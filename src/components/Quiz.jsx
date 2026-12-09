import "../styles/Quiz.css";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Quiz({ quiz, exitQuiz }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [answerError, setAnswerError] = useState("");

  const question = quiz.questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];
  const isAnswered = selectedAnswer !== undefined;

  async function selectAnswer(answerIndex) {
    if (isAnswered || isSubmittingAnswer) return;

    setIsSubmittingAnswer(true);
    setAnswerError("");

    try {
      const { data, error } = await supabase.rpc("submit_quiz_answer", {
        requested_question: question.id,
        submitted_index: answerIndex,
      });

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;
      if (!result) throw new Error("Nuk u mor përgjigje nga serveri.");

      setAnswers((previousAnswers) => ({
        ...previousAnswers,
        [currentQuestion]: { ...result, selectedIndex: answerIndex },
      }));
    } catch (error) {
      setAnswerError(error.message || "Përgjigjja nuk u ruajt. Provo përsëri.");
    } finally {
      setIsSubmittingAnswer(false);
    }
  }

  function getAnswerClass(index) {
    if (!isAnswered) return "answerButton";
    if (index === selectedAnswer.correct_index) return "correct";
    if (index === selectedAnswer.selectedIndex) return "incorrect";
    return "answerButton";
  }

  function calculateScore() {
    return quiz.questions.reduce((total, currentQuestion, index) => {
      return total + (answers[index]?.is_correct ? 1 : 0);
    }, 0);
  }

  function finishQuiz() {
    setIsFinished(true);
  }

  function confirmExitQuiz() {
    exitQuiz();
  }

  function renderExitConfirmation() {
    if (!showExitConfirmation) return null;

    return (
      <div className="modalOverlay" role="presentation">
        <div
          className="exitModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exitQuizTitle"
        >
          <h2 id="exitQuizTitle">Quit quiz?</h2>
          <p>Your current progress will be lost.</p>

          <div className="modalActions">
            <button onClick={() => setShowExitConfirmation(false)}>
              Cancel
            </button>
            <button className="quitButton" onClick={confirmExitQuiz}>
              Yes, quit
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const score = calculateScore();

    return (
      <div className="infoPanel">
        <h1>Quiz Finished</h1>
        <h2>
          Your score: {score} / {quiz.questions.length}
        </h2>

        <button
          className="exitQuizButton"
          onClick={() => setShowExitConfirmation(true)}
        >
          Exit Quiz
        </button>

        {renderExitConfirmation()}
      </div>
    );
  }

  return (
    <div className="infoPanel">
      <h1 className="quizTitle">{quiz.title}</h1>

      <p>
        Question {currentQuestion + 1} of {quiz.questions.length}
      </p>

      <h2>{question.question}</h2>

      {question.image && (
        <img
          className="questionImage"
          src={question.image}
          alt={question.imageAlt || "Question illustration"}
        />
      )}

      {question.answers.map((answer, index) => (
        <button
          key={index}
          className={getAnswerClass(index)}
          onClick={() => selectAnswer(index)}
          disabled={isAnswered || isSubmittingAnswer}
        >
          {answer}
        </button>
      ))}

      {isSubmittingAnswer && <p className="answerStatus">Duke kontrolluar përgjigjen…</p>}
      {answerError && <p className="quizMessage">{answerError}</p>}

      {isAnswered && (
        <p className="explanation">
          <strong>Explanation:</strong> {selectedAnswer.explanation}
        </p>
      )}

      <div className="quizNavigation">
        <button
          onClick={() => setCurrentQuestion(currentQuestion - 1)}
          disabled={currentQuestion === 0}
        >
          Previous
        </button>

        {currentQuestion === quiz.questions.length - 1 ? (
          <button onClick={finishQuiz}>Finish Quiz</button>
        ) : (
          <button onClick={() => setCurrentQuestion(currentQuestion + 1)}>
            Next
          </button>
        )}
      </div>

      <button
        className="exitQuizButton"
        onClick={() => setShowExitConfirmation(true)}
      >
        Exit Quiz
      </button>

      {renderExitConfirmation()}
    </div>
  );
}

export default Quiz;
