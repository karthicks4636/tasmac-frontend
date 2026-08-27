import React from "react";
import { Alert } from "@mui/material";

const ErrorMessageBox = ({ errorMessage, setSeverity = "error" }) => {
  // Function to check if the message contains HTML
  const isHtml = (message) =>
    typeof message === "string" && /<\/?[a-z][\s\S]*>/i.test(message);

  let content;

  if (isHtml(errorMessage)) {
    // Render HTML error message
    content = (
      <div
        dangerouslySetInnerHTML={{ __html: errorMessage }}
        style={{ whiteSpace: "pre-wrap" }}
      />
    );
  } else if (typeof errorMessage === "object" && errorMessage !== null) {
    // Render beautified JSON for object errors
    content = (
      <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>
        {JSON.stringify(errorMessage, null, 2)}
      </pre>
    );
  } else {
    // Render plain text for other types of errors
    content = errorMessage;
  }

  return (
    <div className="select-none">
      <Alert severity={setSeverity}>{content}</Alert>
    </div>
  );
};

export default ErrorMessageBox;
