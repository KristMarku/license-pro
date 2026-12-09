import imazheriStructure from "./structure.json";

const questionFiles = import.meta.glob("../questions/**/*.json", {
  eager: true,
  import: "default",
});

const fieldDefinitions = {
  mami: { title: "Mami", folder: "mami", sectionTitle: "Temat e Mamisë" },
  infermieri: { title: "Infermieri", folder: "infermieri", sectionTitle: "Temat e Infermierisë" },
  "teknik-laboratori": {
    title: "Teknik Laboratori",
    folder: "tek-lab",
    sectionTitle: "Temat e Laboratorit",
  },
};

function getTopicTitle(filePath) {
  const fileName = filePath.split("/").at(-1).replace(/\.json$/i, "");
  const title = fileName
    .replace(/^(img|lab)-\d+-/i, "")
    .replace(/^(mami|inf)-/i, "")
    .replace(/^lab-/i, "")
    .replaceAll("-", " ");

  return title.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("sq-AL"));
}

function makeFieldStructure(fieldId, definition) {
  const folderPrefix = `../questions/${definition.folder}/`;
  const lessons = Object.keys(questionFiles)
    .filter((filePath) => filePath.startsWith(folderPrefix))
    .sort()
    .map((filePath) => {
      const questionFile = filePath.slice("../questions/".length);
      const questions = questionFiles[filePath];
      const title = getTopicTitle(filePath);

      return {
        id: questionFile.replace(/\.json$/i, ""),
        title,
        type: "lesson",
        questionFile,
        questions: Array.isArray(questions) ? questions.length : 0,
        description: `Praktiko ${questions?.length ?? 0} pyetje nga tema ${title}.`,
      };
    });

  return {
    id: fieldId,
    title: definition.title,
    type: "root",
    description: `Zgjidh provimin ose një temë të ${definition.title.toLocaleLowerCase("sq-AL")}.`,
    children: [
      {
        id: `${fieldId}-exam`,
        title: "Provimi",
        type: "exam",
        description: "Simulo provimin me 50 pyetje të rastësishme nga të gjitha temat.",
      },
      {
        id: `${fieldId}-topics`,
        title: definition.sectionTitle,
        type: "folder",
        description: "Zgjidh një temë për të praktikuar pyetjet e saj.",
        children: lessons,
      },
    ],
  };
}

export const fieldStructures = {
  imazheri: imazheriStructure,
};

for (const [fieldId, definition] of Object.entries(fieldDefinitions)) {
  fieldStructures[fieldId] = makeFieldStructure(fieldId, definition);
}
