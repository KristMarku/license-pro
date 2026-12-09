import { useState } from "react";

import Navigation from "../components/Navigation";
import InfoPanel from "../components/InfoPanel";
import Quiz from "../components/Quiz";
import generateQuiz from "../utils/generateQuiz";

import "../styles/Home.css";

function Home({ structure, onChangeField }) {
  const [currentNode, setCurrentNode] = useState(structure);
  const [history, setHistory] = useState([]);
  const [direction, setDirection] = useState("forward");
  const [quiz, setQuiz] = useState(null);
  const [quizMessage, setQuizMessage] = useState("");

  function handleClick(item) {
    setDirection("forward");
    setQuizMessage("");
    setHistory([...history, currentNode]);
    setCurrentNode(item);
  }

  function goBack() {
    if (history.length === 0) return;

    setDirection("back");
    setQuizMessage("");

    const previous = history[history.length - 1];

    setCurrentNode(previous);
    setHistory(history.slice(0, -1));
  }

  function startQuiz(shuffleLesson = false) {
    const generatedQuiz = generateQuiz(currentNode, structure, shuffleLesson);

    if (generatedQuiz === null) {
      setQuizMessage("This topic has no questions yet.");
      return;
    }

    setQuizMessage("");
    setQuiz(generatedQuiz);
  }

  function exitQuiz() {
    setQuiz(null);
    setQuizMessage("");

    if (window.matchMedia("(max-width: 768px)").matches) {
      setCurrentNode(structure);
      setHistory([]);
      setDirection("back");
    }
  }

  return (
    <div
      className={`home ${currentNode.type === "root" ? "atRoot" : ""} ${
        quiz !== null ? "isQuizActive" : ""
      }`}
    >
      <a className="homeBrand" href="#home" aria-label="Mentora, faqja kryesore">
        mentora<span>.</span>
      </a>
      <button className="fieldSwitch" onClick={onChangeField} type="button">← Ndrysho fushën</button>
      <Navigation
        currentNode={currentNode}
        history={history}
        handleClick={handleClick}
        goBack={goBack}
        direction={direction}
      />

      {quiz === null ? (
        <InfoPanel
          currentNode={currentNode}
          onStartQuiz={startQuiz}
          quizMessage={quizMessage}
        />
      ) : (
        <Quiz quiz={quiz} exitQuiz={exitQuiz} />
      )}
    </div>
  );
}

export default Home;
