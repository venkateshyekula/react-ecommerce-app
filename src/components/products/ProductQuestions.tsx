import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";

import Loader from "../common/Loader";
import { useAuth } from "../../context/useAuth";
import { productQuestionService } from "../../services/productQuestionService";

import type { Product } from "../../types/product";
import type { ProductQuestion } from "../../types/productQuestion";

import "./pdpCommunityFlat.css";

interface ProductQuestionsProps {
  product: Product;
}

const MAX_QUESTION_IMAGES = 3;
const MAX_IMAGE_SIZE_MB = 1.5;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const convertFileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.readAsDataURL(file);
  });
};

const formatQuestionDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
};

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const RefreshIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ChatTextIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="13" y2="13" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

/* ==========================================================================
   Main Component
   ========================================================================== */

const ProductQuestions = ({ product }: ProductQuestionsProps) => {
  const { currentUser, isAuthenticated } = useAuth();

  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [questionText, setQuestionText] = useState<string>("");
  const [questionImages, setQuestionImages] = useState<string[]>([]);
  const [answerTextByQuestionId, setAnswerTextByQuestionId] = useState<
    Record<string, string>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingQuestion, setIsSavingQuestion] = useState<boolean>(false);
  const [answeringQuestionId, setAnsweringQuestionId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const userRole = currentUser?.role;
  const canAskQuestion = userRole === "CUSTOMER" || userRole === "ADMIN";
  const canAnswerQuestion =
    userRole === "ADMIN" ||
    (userRole === "SELLER" && currentUser?.id === product.sellerId);

  const loadQuestions = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const result = await productQuestionService.getQuestionsByProductId(
          product.id
        );

        if (signal?.aborted) return;
        setQuestions(result);
      } catch {
        if (signal?.aborted) return;
        setErrorMessage(
          "Unable to load product questions. Please make sure JSON Server is running."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [product.id]
  );

  useEffect(() => {
    const controller = new AbortController();

    setQuestionText("");
    setQuestionImages([]);
    setAnswerTextByQuestionId({});
    setErrorMessage("");
    setSuccessMessage("");

    void loadQuestions(controller.signal);

    return () => controller.abort();
  }, [product.id, loadQuestions]);

  const visibleQuestions = useMemo(() => {
    if (userRole === "ADMIN") return questions;
    return questions.filter((question) => question.status !== "HIDDEN");
  }, [questions, userRole]);

  const answeredCount = useMemo(
    () => visibleQuestions.filter((q) => q.status === "ANSWERED").length,
    [visibleQuestions]
  );

  const handleQuestionChange = (
    event: ChangeEvent<HTMLTextAreaElement>
  ): void => {
    setQuestionText(event.target.value);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleQuestionImageChange = async (
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const selectedFiles = Array.from(event.target.files ?? []);
    if (selectedFiles.length === 0) return;

    if (questionImages.length + selectedFiles.length > MAX_QUESTION_IMAGES) {
      setErrorMessage(`You can upload up to ${MAX_QUESTION_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");

      const validatedFiles = selectedFiles.filter((file) => {
        const isAllowedType = ALLOWED_IMAGE_TYPES.includes(file.type);
        const isAllowedSize = file.size <= MAX_IMAGE_SIZE_MB * 1024 * 1024;
        return isAllowedType && isAllowedSize;
      });

      if (validatedFiles.length !== selectedFiles.length) {
        setErrorMessage(
          `Only JPG, PNG, or WEBP images up to ${MAX_IMAGE_SIZE_MB}MB are allowed.`
        );
        event.target.value = "";
        return;
      }

      const imageUrls = await Promise.all(
        validatedFiles.map((file) => convertFileToDataUrl(file))
      );

      setQuestionImages((prev) => [...prev, ...imageUrls]);
    } catch {
      setErrorMessage("Unable to upload image. Please try again.");
    } finally {
      event.target.value = "";
    }
  };

  const handleRemoveQuestionImage = (imageUrl: string): void => {
    setQuestionImages((prev) => prev.filter((url) => url !== imageUrl));
  };

  const handleAskQuestion = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!currentUser || !canAskQuestion) {
      setErrorMessage("Only customers and admins can ask product questions.");
      return;
    }

    const question = questionText.trim();
    if (!question) {
      setErrorMessage("Please enter your question.");
      return;
    }

    try {
      setIsSavingQuestion(true);
      setErrorMessage("");
      setSuccessMessage("");

      const createdQuestion = await productQuestionService.createQuestion({
        productId: product.id,
        productName: product.name,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        userId: currentUser.id,
        userName: currentUser.name,
        question,
        imageUrls: questionImages,
      });

      setQuestions((prev) => [createdQuestion, ...prev]);
      setQuestionText("");
      setQuestionImages([]);
      setSuccessMessage("Your question has been submitted successfully.");
    } catch {
      setErrorMessage("Unable to submit question. Please try again.");
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const handleAnswerTextChange = (questionId: string, value: string): void => {
    setAnswerTextByQuestionId((prev) => ({ ...prev, [questionId]: value }));
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleAnswerQuestion = async (
    question: ProductQuestion
  ): Promise<void> => {
    if (!currentUser || !canAnswerQuestion) {
      setErrorMessage("Only seller or admin can answer this question.");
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
      setSuccessMessage("");

      const updatedQuestion = await productQuestionService.answerQuestion(
        question.id,
        {
          answer,
          answeredByUserId: currentUser.id,
          answeredByName: currentUser.name,
        }
      );

      setQuestions((prev) =>
        prev.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q))
      );
      setAnswerTextByQuestionId((prev) => ({ ...prev, [question.id]: "" }));
      setSuccessMessage("Question answered successfully.");
    } catch {
      setErrorMessage("Unable to answer question. Please try again.");
    } finally {
      setAnsweringQuestionId("");
    }
  };

  const handleHideQuestion = async (
    question: ProductQuestion
  ): Promise<void> => {
    try {
      const updatedQuestion = await productQuestionService.updateQuestionStatus(
        question.id,
        question.status === "HIDDEN" ? "OPEN" : "HIDDEN"
      );

      setQuestions((prev) =>
        prev.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q))
      );
    } catch {
      setErrorMessage("Unable to update question status.");
    }
  };

  if (isLoading) {
    return <Loader message="Loading product questions..." />;
  }

  return (
    <section className="pq-module" aria-label="Questions and Answers">
      {errorMessage ? (
        <div className="pdp-alert pdp-alert--error" role="alert">
          <AlertCircleIcon />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {successMessage ? (
        <div className="pdp-alert pdp-alert--success" role="status">
          <CheckCircleIcon />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div className="pq-summary">
        <div>
          <h4 className="pq-summary-title">Questions &amp; Answers</h4>
          <p className="pq-summary-meta">
            {visibleQuestions.length} questions • {answeredCount} answered
          </p>
        </div>

        <button
          type="button"
          className="pdp-btn pdp-btn--outline pdp-btn--sm"
          onClick={() => void loadQuestions()}
        >
          <RefreshIcon />
          <span>Refresh</span>
        </button>
      </div>

      <div className="pq-form-card">
        <h4 className="pq-card-title">Ask about this product</h4>

        {!isAuthenticated ? (
          <p className="pq-muted">
            Please{" "}
            <Link to="/login" className="pq-link">
              login
            </Link>{" "}
            to ask a question.
          </p>
        ) : !canAskQuestion ? (
          <p className="pq-muted">
            Product questions can be asked only by customer and admin accounts.
          </p>
        ) : (
          <form className="pq-form" onSubmit={handleAskQuestion}>
            <textarea
              className="pdp-textarea"
              rows={3}
              placeholder="Ask a question about size, delivery, warranty, damage, product details..."
              value={questionText}
              onChange={handleQuestionChange}
            />

            <div className="pq-upload-box">
              <label htmlFor="questionImages" className="pdp-label">
                Upload Images
              </label>

              <input
                id="questionImages"
                type="file"
                className="pq-file-input"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(event) => void handleQuestionImageChange(event)}
              />

              <p className="pq-upload-hint">
                Optional. Upload up to {MAX_QUESTION_IMAGES} images. JPG, PNG,
                WEBP only. Max {MAX_IMAGE_SIZE_MB}MB each.
              </p>
            </div>

            {questionImages.length > 0 ? (
              <div className="pq-preview-list">
                {questionImages.map((imageUrl) => (
                  <div className="pq-preview" key={imageUrl}>
                    <img src={imageUrl} alt="Question upload preview" />
                    <button
                      type="button"
                      className="pq-preview-remove"
                      onClick={() => handleRemoveQuestionImage(imageUrl)}
                      aria-label="Remove uploaded image"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              <button
                type="submit"
                className="pdp-btn pdp-btn--primary"
                disabled={isSavingQuestion}
              >
                {isSavingQuestion ? (
                  <span className="pdp-spinner" aria-hidden="true" />
                ) : null}
                <span>Submit Question</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {visibleQuestions.length === 0 ? (
        <div className="pq-empty">
          <span className="pq-empty-icon" aria-hidden="true">
            <ChatTextIcon />
          </span>
          <h5 className="pq-empty-title">No questions yet</h5>
          <p className="pq-muted">
            Be the first to ask a question about this product.
          </p>
        </div>
      ) : (
        <div className="pq-list">
          {visibleQuestions.map((question) => (
            <article
              key={question.id}
              className={`pq-card${
                question.status === "HIDDEN" ? " is-hidden" : ""
              }`}
            >
              <div className="pq-card-top">
                <div className="pq-card-body">
                  <div className="pq-q-row">
                    <span className="pq-q-badge">Q</span>
                    <h5 className="pq-q-text">{question.question}</h5>
                  </div>

                  <p className="pq-meta">
                    Asked by {question.userName} on{" "}
                    {formatQuestionDate(question.createdAt)}
                  </p>

                  {question.imageUrls?.length ? (
                    <div className="pq-attachment-list">
                      {question.imageUrls.map((imageUrl, index) => (
                        <a
                          key={`${question.id}-image-${index}`}
                          href={imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="pq-attachment"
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
                    <div className="pq-answer-box">
                      <span className="pq-a-badge">A</span>
                      <div className="pq-answer-content">
                        <p className="pq-answer-text">{question.answer}</p>
                        <p className="pq-answer-meta">
                          Answered by {question.answeredByName}
                          {question.answeredAt
                            ? ` on ${formatQuestionDate(question.answeredAt)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <span className="pq-status-badge">Awaiting answer</span>
                  )}

                  {canAnswerQuestion && question.status !== "HIDDEN" ? (
                    <div className="pq-answer-form">
                      <textarea
                        className="pdp-textarea"
                        rows={3}
                        placeholder="Write seller/admin answer..."
                        value={answerTextByQuestionId[question.id] ?? ""}
                        onChange={(event) =>
                          handleAnswerTextChange(
                            question.id,
                            event.target.value
                          )
                        }
                      />

                      <button
                        type="button"
                        className="pdp-btn pdp-btn--primary pdp-btn--sm"
                        disabled={answeringQuestionId === question.id}
                        onClick={() => void handleAnswerQuestion(question)}
                      >
                        {answeringQuestionId === question.id ? (
                          <span className="pdp-spinner" aria-hidden="true" />
                        ) : null}
                        <span>
                          {question.answer ? "Update Answer" : "Submit Answer"}
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {userRole === "ADMIN" ? (
                  <button
                    type="button"
                    className="pdp-btn pdp-btn--neutral pdp-btn--sm"
                    onClick={() => void handleHideQuestion(question)}
                  >
                    {question.status === "HIDDEN" ? "Unhide" : "Hide"}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductQuestions;