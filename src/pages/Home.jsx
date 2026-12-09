import { useEffect, useState } from "react";

import Navigation from "../components/Navigation";
import InfoPanel from "../components/InfoPanel";
import Quiz from "../components/Quiz";
import generateQuiz from "../utils/generateQuiz";

import "../styles/Home.css";

function Home({ structure, initialNodeType, user, hasFullAccess, onNeedAuth, onChangeField }) {
  const initialNode = initialNodeType
    ? structure.children?.find((item) => item.type === initialNodeType) ?? structure
    : structure;
  const [currentNode, setCurrentNode] = useState(initialNode);
  const [history, setHistory] = useState([]);
  const [direction, setDirection] = useState("forward");
  const [quiz, setQuiz] = useState(null);
  const [quizMessage, setQuizMessage] = useState("");
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);

  useEffect(() => {
    if (initialNodeType !== "trial") return undefined;

    const trialNode = structure.children?.find((item) => item.type === "trial");
    if (!trialNode) return undefined;

    let isCurrent = true;
    setIsLoadingQuiz(true);
    generateQuiz(trialNode, structure)
      .then((generatedQuiz) => {
        if (!isCurrent) return;
        if (generatedQuiz) setQuiz(generatedQuiz);
        else setQuizMessage("Nuk u gjetën pyetjet e kuizit provë.");
      })
      .catch((error) => isCurrent && setQuizMessage(error.message || "Kuizi provë nuk u ngarkua."))
      .finally(() => isCurrent && setIsLoadingQuiz(false));

    return () => { isCurrent = false; };
  }, [initialNodeType, structure]);

  function handleClick(item) {
    setDirection("forward");

    if (item.type === "lesson" && !user) {
      setQuizMessage("Regjistrohu ose hyr për të hapur kapitullin falas.");
      onNeedAuth();
      return;
    }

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

  async function startQuiz(shuffleLesson = false) {
    if (currentNode.type === "exam" && !hasFullAccess) {
      if (!user) {
        setQuizMessage("Hyr ose regjistrohu për të vazhduar me provimin e plotë.");
        onNeedAuth();
        return;
      }
      setQuizMessage("Provimi i plotë kërkon akses të plotë në këtë fushë.");
      return;
    }

    if (currentNode.type === "lesson" && !currentNode.isFree && !hasFullAccess) {
      setQuizMessage("Ky kapitull kërkon akses të plotë në këtë fushë.");
      return;
    }

    setIsLoadingQuiz(true);
    setQuizMessage("");

    try {
      const generatedQuiz = await generateQuiz(currentNode, structure, shuffleLesson);

      if (generatedQuiz === null) {
        setQuizMessage("This topic has no questions yet.");
        return;
      }

      setQuiz(generatedQuiz);
    } catch (error) {
      setQuizMessage(error.message || "Nuk mund të ngarkoheshin pyetjet.");
    } finally {
      setIsLoadingQuiz(false);
    }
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
        isAuthenticated={Boolean(user)}
        hasFullAccess={hasFullAccess}
      />

      {quiz === null ? (
        <InfoPanel
          currentNode={currentNode}
          onStartQuiz={startQuiz}
          quizMessage={quizMessage}
          isLoadingQuiz={isLoadingQuiz}
        />
      ) : (
        <Quiz quiz={quiz} exitQuiz={exitQuiz} />
      )}
    </div>
  );
}

export default Home;
