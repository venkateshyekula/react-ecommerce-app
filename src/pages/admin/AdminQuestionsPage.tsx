import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAuth } from "../../context/useAuth";
import { productQuestionService } from "../../services/productQuestionService";
import type {
  ProductQuestion,
  ProductQuestionStatus,
} from "../../types/productQuestion";
import { useToast } from "../../context/useToast";
import "../../styles/adminPortal.css";

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  { value: "OPEN", label: "Open" },
  { value: "ANSWERED", label: "Answered" },
  { value: "HIDDEN", label: "Hidden" },
];

const rowStatusOptions = [
  { value: "OPEN", label: "OPEN" },
  { value: "ANSWERED", label: "ANSWERED" },
  { value: "HIDDEN", label: "HIDDEN" },
];

const AdminQuestionsPage = () => {
  const { currentUser } = useAuth();

  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<ProductQuestionStatus | "">(
    ""
  );
  const [answerTextByQuestionId, setAnswerTextByQuestionId] = useState<
    Record<string, string>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingQuestionId, setUpdatingQuestionId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const { showToast } = useToast();

  const loadQuestions = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const result = await productQuestionService.getQuestions();
      setQuestions(result);
    } catch {
      setErrorMessage(
        "Unable to load questions. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadQuestions();
  }, []);

  const filteredQuestions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return questions.filter((question) => {
      const matchesSearch =
        !query ||
        question.productName.toLowerCase().includes(query) ||
        question.question.toLowerCase().includes(query) ||
        question.userName.toLowerCase().includes(query) ||
        question.sellerName?.toLowerCase().includes(query);

      const matchesStatus = !statusFilter || question.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [questions, searchText, statusFilter]);

  const handleAnswer = async (question: ProductQuestion): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Admin user is missing.");
      return;
    }

    const answer = answerTextByQuestionId[question.id]?.trim();

    if (!answer) {
      setErrorMessage("Please enter an answer.");
      return;
    }

    try {
      setUpdatingQuestionId(question.id);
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

      setAnswerTextByQuestionId((previousValues) => ({
        ...previousValues,
        [question.id]: "",
      }));
    } catch {
      setErrorMessage("Unable to answer question.");
    } finally {
      setUpdatingQuestionId("");
    }
  };

  const handleStatusChange = async (
    question: ProductQuestion,
    status: ProductQuestionStatus
  ): Promise<void> => {
    if (status === question.status) {
      return;
    }

    try {
      setUpdatingQuestionId(question.id);

      const updatedQuestion = await productQuestionService.updateQuestionStatus(
        question.id,
        status
      );

      setQuestions((previousQuestions) =>
        previousQuestions.map((existingQuestion) =>
          existingQuestion.id === updatedQuestion.id
            ? updatedQuestion
            : existingQuestion
        )
      );
    } catch {
      setErrorMessage("Unable to update question status.");
    } finally {
      setUpdatingQuestionId("");
    }
  };

  const handleDelete = async (questionId: string): Promise<void> => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await productQuestionService.deleteQuestion(questionId);

      setQuestions((previousQuestions) =>
        previousQuestions.filter((question) => question.id !== questionId)
      );

      showToast(
        "Question deleted",
        "Question was deleted successfully.",
        "success"
      );
    } catch {
      showToast("Unable to delete question", "Please try again.", "danger");
    }
  };

  if (isLoading) {
    return <Loader message="Loading product questions..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Product Questions</h1>
          <p className="myn-seller-subtitle">
            Moderate customer questions and seller/admin answers.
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

      <section className="myn-admin-filter-bar">
        <div className="myn-admin-field">
          <label className="myn-admin-label">Search</label>
          <input
            className="myn-admin-input"
            placeholder="Search by product, question, customer, or seller..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="myn-admin-field">
          <label className="myn-admin-label">Status</label>
          <ResponsiveDropdown
            value={statusFilter}
            options={statusFilterOptions}
            onChange={(nextValue) =>
              setStatusFilter(nextValue as ProductQuestionStatus | "")
            }
            ariaLabel="Filter question status"
          />
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          disabled={!searchText && !statusFilter}
          onClick={() => {
            setSearchText("");
            setStatusFilter("");
          }}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Clear
        </button>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Product</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Answer / Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredQuestions.map((question) => (
                <tr key={question.id}>
                  <td style={{ maxWidth: 320 }}>
                    <p className="myn-seller-cell-title">{question.question}</p>

                    {question.imageUrls?.length ? (
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          flexWrap: "wrap",
                          margin: "8px 0",
                        }}
                      >
                        {question.imageUrls.map((imageUrl, index) => (
                          <a
                            key={`${question.id}-admin-image-${index}`}
                            href={imageUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              src={imageUrl}
                              alt={`Question attachment ${index + 1}`}
                              className="myn-admin-thumb"
                            />
                          </a>
                        ))}
                      </div>
                    ) : null}

                    {question.answer ? (
                      <p className="myn-seller-cell-meta" style={{ marginTop: 4 }}>
                        <strong>Answer:</strong> {question.answer}
                      </p>
                    ) : null}
                  </td>

                  <td>
                    <p className="myn-seller-cell-title">
                      {question.productName}
                    </p>
                    <p className="myn-seller-cell-meta">
                      Seller: {question.sellerName ?? "-"}
                    </p>
                  </td>

                  <td>{question.userName}</td>

                  <td>
                    <div style={{ minWidth: 132 }}>
                      <ResponsiveDropdown
                        value={question.status}
                        disabled={updatingQuestionId === question.id}
                        options={rowStatusOptions}
                        onChange={(nextValue) =>
                          void handleStatusChange(
                            question,
                            nextValue as ProductQuestionStatus
                          )
                        }
                        ariaLabel={`Update status for question by ${question.userName}`}
                      />
                    </div>
                  </td>

                  <td style={{ minWidth: 240 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <textarea
                        className="myn-admin-textarea"
                        rows={2}
                        placeholder="Write answer..."
                        value={answerTextByQuestionId[question.id] ?? ""}
                        onChange={(event) =>
                          setAnswerTextByQuestionId((previousValues) => ({
                            ...previousValues,
                            [question.id]: event.target.value,
                          }))
                        }
                      />

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          className="myn-seller-btn-primary"
                          disabled={updatingQuestionId === question.id}
                          onClick={() => void handleAnswer(question)}
                        >
                          {question.answer ? "Update" : "Answer"}
                        </button>

                        <button
                          type="button"
                          className="myn-admin-icon-btn is-delete"
                          onClick={() => void handleDelete(question.id)}
                          aria-label={`Delete question by ${question.userName}`}
                          title="Delete"
                        >
                          <i className="bi bi-trash3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <p className="myn-seller-empty">No questions found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminQuestionsPage;