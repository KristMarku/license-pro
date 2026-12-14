import { createClient } from "@supabase/supabase-js";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectUrl = process.env.VITE_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!projectUrl || !secretKey) {
  throw new Error(
    "Set VITE_SUPABASE_URL and the private SUPABASE_SECRET_KEY in .env.local before importing.",
  );
}

const supabase = createClient(projectUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const questionsDirectory = path.resolve(scriptDirectory, "../src/questions");
const fieldDefinitions = [
  { id: "imazheri", title: "Imazheri", directory: "imazheri" },
  { id: "mami", title: "Mami", directory: "mami" },
  { id: "infermieri", title: "Infermieri", directory: "infermieri" },
  { id: "teknik-laboratori", title: "Teknik Laboratori", directory: "tek-lab" },
  { id: "fizioterapi", title: "Fizioterapi", directory: "fizioterapi" },
  { id: "logopedi", title: "Logopedi", directory: "logopedi" },
];

const imazheriStructure = JSON.parse(
  await readFile(path.resolve(scriptDirectory, "../src/data/structure.json"), "utf8"),
);
const imazheriTitles = new Map();

function indexStructureTitles(node) {
  if (node.questionFile) imazheriTitles.set(node.questionFile, node.title);
  for (const child of node.children ?? []) indexStructureTitles(child);
}

indexStructureTitles(imazheriStructure);

function makeTopicTitle(field, fileName) {
  const relativePath = `${field.directory}/${fileName}`;
  if (field.id === "imazheri" && imazheriTitles.has(relativePath)) {
    return imazheriTitles.get(relativePath);
  }

  return fileName
    .replace(/\.json$/i, "")
    .replace(/^(img|lab)-\d+-/i, "")
    .replace(/^\d+-/, "")
    .replace(/^(mami|inf)-/i, "")
    .replaceAll("-", " ")
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("sq-AL"));
}

async function upsertInBatches(table, rows, onConflict) {
  for (let offset = 0; offset < rows.length; offset += 400) {
    const batch = rows.slice(offset, offset + 400);
    const { error } = await supabase.from(table).upsert(batch, { onConflict });
    if (error) throw new Error(`Import failed for ${table}: ${error.message}`);
  }
}

const fields = fieldDefinitions.map((field, sortOrder) => ({
  id: field.id,
  title: field.title,
  sort_order: sortOrder,
}));
const topics = [];
const questionRows = [];
const keyRows = [];

for (const field of fieldDefinitions) {
  const directory = path.join(questionsDirectory, field.directory);
  const fileNames = (await readdir(directory))
    .filter((fileName) => fileName.toLowerCase().endsWith(".json"))
    .sort((left, right) => left.localeCompare(right));

  if (fileNames.length === 0) {
    throw new Error(`No question files found for ${field.title}.`);
  }

  let trialTopicIndex = -1;
  for (const [topicIndex, fileName] of fileNames.entries()) {
    const questions = JSON.parse(await readFile(path.join(directory, fileName), "utf8"));
    if (!Array.isArray(questions)) {
      throw new Error(`${field.directory}/${fileName} must contain a JSON array.`);
    }
    if (questions.length >= 50) {
      trialTopicIndex = topicIndex;
      break;
    }
  }

  if (trialTopicIndex === -1) {
    throw new Error(`${field.title} needs at least one topic with 50 questions for its fixed trial.`);
  }

  for (const [topicIndex, fileName] of fileNames.entries()) {
    const fileContents = await readFile(path.join(directory, fileName), "utf8");
    const questions = JSON.parse(fileContents);
    const topicId = `${field.id}__${fileName.replace(/\.json$/i, "")}`;

    if (!Array.isArray(questions)) {
      throw new Error(`${field.directory}/${fileName} must contain a JSON array.`);
    }

    topics.push({
      id: topicId,
      field_id: field.id,
      title: makeTopicTitle(field, fileName),
      sort_order: topicIndex,
      is_free: topicIndex === 0,
    });

    questions.forEach((question, questionIndex) => {
      if (
        !question.id ||
        typeof question.question !== "string" ||
        !Array.isArray(question.answers) ||
        !Number.isInteger(question.correct) ||
        question.correct < 0 ||
        question.correct >= question.answers.length
      ) {
        throw new Error(
          `Invalid question at ${field.directory}/${fileName}, item ${questionIndex + 1}.`,
        );
      }

      questionRows.push({
        id: String(question.id),
        field_id: field.id,
        topic_id: topicId,
        prompt: question.question,
        choices: question.answers,
        image: question.image ?? null,
        image_alt: question.imageAlt ?? null,
        sort_order: questionIndex,
        is_trial: topicIndex === trialTopicIndex && questionIndex < 50,
      });

      keyRows.push({
        question_id: String(question.id),
        correct_index: question.correct,
        explanation: question.explanation ?? null,
      });
    });
  }
}

await upsertInBatches("fields", fields, "id");
await upsertInBatches("topics", topics, "id");
await upsertInBatches("questions", questionRows, "id");
await upsertInBatches("question_keys", keyRows, "question_id");

console.log(
  `Imported ${fields.length} fields, ${topics.length} topics, and ${questionRows.length} questions. ` +
    "The first 50 questions in the first topic with at least 50 questions form each public trial; the first topic is also free for signed-in users.",
);
