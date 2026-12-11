import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "../styles/ResultsDashboard.css";

const dateFormatter = new Intl.DateTimeFormat("sq-AL", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function ResultsDashboard({ onBack }) {
  const [attempts, setAttempts] = useState([]);
  const [fieldTitles, setFieldTitles] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;
    Promise.all([
      supabase
        .from("quiz_attempts")
        .select("id, field_id, total_questions, correct_answers, score_points, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("fields").select("id, title"),
    ]).then(([attemptResult, fieldResult]) => {
      if (!isCurrent) return;
      if (attemptResult.error) setErrorMessage(attemptResult.error.message);
      else setAttempts(attemptResult.data ?? []);
      if (fieldResult.error) setErrorMessage((current) => current || fieldResult.error.message);
      else setFieldTitles(Object.fromEntries((fieldResult.data ?? []).map((field) => [field.id, field.title])));
      setIsLoading(false);
    }).catch((error) => {
      if (!isCurrent) return;
      setErrorMessage(error.message || "Rezultatet nuk u ngarkuan.");
      setIsLoading(false);
    });

    return () => { isCurrent = false; };
  }, []);

  return (
    <main className="resultsDashboard">
      <header className="resultsHeader">
        <a className="resultsBrand" href="#home" aria-label="Mentora">mentora<span>.</span></a>
        <button type="button" className="resultsBackButton" onClick={onBack}>Kthehu</button>
      </header>
      <section className="resultsContent" aria-labelledby="resultsTitle">
        <p className="resultsEyebrow">DASHBOARD</p>
        <h1 id="resultsTitle">Rezultatet e mia</h1>
        <p className="resultsIntro">Rezultatet e ruajtura nga simulimet e provimit t&#235; licenc&#235;s.</p>
        {isLoading ? (
          <p className="resultsStatus">Duke ngarkuar rezultatet...</p>
        ) : errorMessage ? (
          <p className="resultsError" role="alert">{errorMessage}</p>
        ) : attempts.length === 0 ? (
          <div className="resultsEmptyState">Ende nuk ke rezultate t&#235; ruajtura.</div>
        ) : (
          <div className="resultsList">
            {attempts.map((attempt) => (
              <article className="resultCard" key={attempt.id}>
                <div className="resultMainInfo">
                  <h2>{fieldTitles[attempt.field_id] || attempt.field_id}</h2>
                  <time dateTime={attempt.created_at}>{dateFormatter.format(new Date(attempt.created_at))}</time>
                </div>
                <div className={`resultScore ${attempt.score_points >= 51 ? "resultScore--passed" : "resultScore--retry"}`}>
                  <strong>{attempt.score_points}/100</strong>
                  <span>{attempt.correct_answers}/{attempt.total_questions} t&#235; sakta</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}