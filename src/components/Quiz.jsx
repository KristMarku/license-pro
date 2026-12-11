import "../styles/Quiz.css";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Quiz({ quiz, exitQuiz }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [showStopSummary, setShowStopSummary] = useState(false);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [answerError, setAnswerError] = useState("");

  const question = quiz.questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];
  const isAnswered = selectedAnswer !== undefined;
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((answer) => answer.is_correct).length;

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
      if (!result) throw new Error("Nuk u mor p\u00ebrgjigje nga serveri.");

      setAnswers((previousAnswers) => ({
        ...previousAnswers,
        [currentQuestion]: { ...result, selectedIndex: answerIndex },
      }));
    } catch (error) {
      setAnswerError(error.message || "P\u00ebrgjigjja nuk u ruajt. Provo p\u00ebrs\u00ebri.");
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

  function renderStopSummary() {
    if (!showStopSummary) return null;

    return (
      <div className="modalOverlay" role="presentation">
        <section className="exitModal stopQuizModal" role="dialog" aria-modal="true" aria-labelledby="stopQuizTitle">
          <h2 id="stopQuizTitle">P&#235;rmbledhje e kuizit</h2>
          {answeredCount === 0 ? (
            <p>Nuk ke dh&#235;n&#235; ende p&#235;rgjigje.</p>
          ) : (
            <p className="stopQuizScore">P&#235;rgjigje t&#235; sakta: <strong>{correctCount}</strong> nga <strong>{answeredCount}</strong> t&#235; p&#235;rgjigjura.</p>
          )}
          <p className="stopQuizProgress">Ke p&#235;rgjigjur {answeredCount} nga {quiz.questions.length} pyetje.</p>
          <p className="stopQuizSaveNote">Progresi nuk ruhet pasi del nga kuizi.</p>
          <div className="modalActions stopQuizActions">
            <button type="button" onClick={() => setShowStopSummary(false)}>Vazhdo kuizin</button>
            <button className="quitButton" type="button" onClick={exitQuiz}>Ndalo dhe kthehu</button>
          </div>
        </section>
      </div>
    );
  }

  if (isFinished) {
    const score = calculateScore();

    return (
      <div className="infoPanel">
        <h1>Quiz Finished</h1>
        <h2>Your score: {score} / {quiz.questions.length}</h2>
        <button className="exitQuizButton" type="button" onClick={exitQuiz}>Kthehu te temat</button>
      </div>
    );
  }

  return (
    <div className="infoPanel">
      <h1 className="quizTitle">{quiz.title}</h1>

      <div className="quizTopBar">
        <div className="quizProgressInfo">
          <p>Pyetja {currentQuestion + 1} nga {quiz.questions.length}</p>
          <span>{answeredCount} t&#235; p&#235;rgjigjura</span>
        </div>
      </div>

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

      {isSubmittingAnswer && <p className="answerStatus">Duke kontrolluar p&#235;rgjigjen...</p>}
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
          <button onClick={() => setIsFinished(true)}>Finish Quiz</button>
        ) : (
          <button onClick={() => setCurrentQuestion(currentQuestion + 1)}>Next</button>
        )}
        <button className="stopQuizButton" type="button" onClick={() => setShowStopSummary(true)}>Ndalo kuizin</button>
      </div>

      {renderStopSummary()}
    </div>
  );
}

export default Quiz;