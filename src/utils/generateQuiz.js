import { supabase } from "../lib/supabaseClient";

function shuffleQuestions(questions) {
  const shuffled = [...questions];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

export default async function generateQuiz(currentNode, rootNode, shuffleLesson = false) {
  const modeByType = {
    trial: "trial",
    exam: "exam",
    lesson: "chapter",
  };
  const mode = modeByType[currentNode.type];

  if (!mode) return null;

  const { data, error } = await supabase.rpc("get_quiz_questions", {
    requested_field: currentNode.fieldId ?? rootNode.id,
    requested_mode: mode,
    requested_topic: currentNode.topicId ?? null,
  });

  if (error) throw error;
  if (!Array.isArray(data) || data.length === 0) return null;

  const questions = data.map((question) => ({
    id: question.id,
    topicId: question.topic_id,
    question: question.prompt,
    answers: question.choices,
    image: question.image,
    imageAlt: question.image_alt,
  }));

  return {
    title: currentNode.title,
    type: currentNode.type,
    fieldId: currentNode.fieldId ?? rootNode.id,
    questions: currentNode.type === "lesson" && shuffleLesson
      ? shuffleQuestions(questions)
      : questions,
  };
}
