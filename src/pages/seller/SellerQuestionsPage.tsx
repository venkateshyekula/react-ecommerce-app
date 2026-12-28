import { useCallback, useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import { productQuestionService } from "../../services/productQuestionService";
import type { ProductQuestion } from "../../types/productQuestion";
import "../../styles/sellerPortal.css";

const SellerQuestionsPage = () => {
  const { currentUser } = useAuth();

  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [answerTextByQuestionId, setAnswerTextByQuestionId] = useState<
    Record<string, string>
  >({});
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [answeringQuestionId, setAnsweringQuestionId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [animatedStatusQuestionIds, setAnimatedStatusQuestionIds] = useState<
    string[]
  >([]);

  const loadQuestions = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      if (!currentUser) {
        setQuestions([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const result = await productQuestionService.getQuestionsBySellerId(
          currentUser.id
        );

        if (signal?.aborted) return;
        setQuestions(result);
      } catch {
        if (signal?.aborted) return;
        setErrorMessage(
          "Unable to load seller questions. Please make sure JSON Server is running."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [currentUser]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadQuestions(controller.signal);

    return () => controller.abort();
  }, [currentUser?.id, loadQuestions]);

  const filteredQuestions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return questions.filter((question) => {
      return (
        !query ||
        question.productName.toLowerCase().includes(query) ||
        question.question.toLowerCase().includes(query) ||
        question.userName.toLowerCase().includes(query)
      );
    });
  }, [questions, searchText]);

  const triggerStatusAnimation = (questionId: string): void => {
    setAnimatedStatusQuestionIds((previousIds) => [
      ...previousIds.filter((id) => id !== questionId),
      questionId,
    ]);

    window.setTimeout(() => {
      setAnimatedStatusQuestionIds((previousIds) =>
        previousIds.filter((id) => id !== questionId)
      );
    }, 900);
  };

  const handleAnswer = async (question: ProductQuestion): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Seller user is missing.");
      return;
    }

    const answer = answerTextByQuestionId[question.id]?.trim();

    if (!answer) {
      setErrorMessage("Please enter an answer.");
      return;
    }

    try {
      setAnsweringQuestionId(question.id);
      setErrorMessage("");

      const updatedQuestion = await productQuestionService.answerQuestion(
        question.id,
        {
          answer,
          answeredByUserId: currentUser.id,
          answeredByName: currentUser.name,
        }
      );

      setQuestions((previousQuestions) =>
        previousQuestions.map((existingQuestion) =>
          existingQuestion.id === updatedQuestion.id
            ? updatedQuestion
            : existingQuestion
        )
      );
      triggerStatusAnimation(updatedQuestion.id);
      setAnswerTextByQuestionId((previousValues) => ({
        ...previousValues,
        [question.id]: "",
      }));
      setErrorMessage("");
    } catch {
      setErrorMessage("Unable to answer question.");
    } finally {
      setAnsweringQuestionId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading seller questions..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Product Questions</h1>
          <p className="myn-seller-subtitle">
            Answer questions asked for your products.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadQuestions()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <div className="myn-seller-panel">
        <input
          className="myn-seller-input"
          placeholder="Search by product, question, or customer..."
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </div>

      <section className="myn-seller-panel">
        {filteredQuestions.length === 0 ? (
          <p className="myn-seller-empty">No questions found.</p>
        ) : (
          <div className="myn-seller-q-list">
            {filteredQuestions.map((question) => (
              <div key={question.id} className="myn-seller-q-card">
                <div className="myn-seller-q-top">
                  <div>
                    <p className="myn-seller-q-product">
                      {question.productName}
                    </p>
                    <p className="myn-seller-q-text">{question.question}</p>
                    <p className="myn-seller-cell-meta">
                      Asked by {question.userName}
                    </p>
                  </div>

                  <span
                    className={`myn-seller-pill ${
                      question.status === "ANSWERED"
                        ? "is-success"
                        : "is-warning"
                    } ${
                      animatedStatusQuestionIds.includes(question.id)
                        ? "status-changed"
                        : ""
                    }`}
                  >
                    {question.status}
                  </span>
                </div>

                {question.imageUrls?.length ? (
                  <div className="question-attachment-list mb-3">
                    {question.imageUrls.map((imageUrl, index) => (
                      <a
                        key={`${question.id}-seller-image-${index}`}
                        href={imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="question-attachment"
                      >
                        <img
                          src={imageUrl}
                          alt={`Question attachment ${index + 1}`}
                        />
                      </a>
                    ))}
                  </div>
                ) : null}

                {question.answer ? (
                  <div className="myn-seller-q-answer">
                    <strong>Answer</strong>
                    <p>{question.answer}</p>
                  </div>
                ) : null}

                <textarea
                  className="myn-seller-textarea"
                  rows={3}
                  placeholder="Write answer..."
                  value={answerTextByQuestionId[question.id] ?? ""}
                  onChange={(event) => {
                    if (errorMessage) setErrorMessage("");
                    setAnswerTextByQuestionId((previousValues) => ({
                      ...previousValues,
                      [question.id]: event.target.value,
                    }));
                  }}
                />

                <div className="myn-seller-q-actions">
                  <button
                    type="button"
                    className="myn-seller-btn-primary"
                    disabled={answeringQuestionId === question.id}
                    onClick={() => void handleAnswer(question)}
                  >
                    {answeringQuestionId === question.id
                      ? "Saving..."
                      : question.answer
                        ? "Update Answer"
                        : "Submit Answer"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SellerQuestionsPage;