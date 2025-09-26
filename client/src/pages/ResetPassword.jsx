import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ChangePassword from "../components/ChangePassword";

const ChangePasswordPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const navigate = useNavigate();

  // Function to handle redirection after successful password reset
  const handlePasswordResetSuccess = () => {
    navigate("/log-in"); // Redirect to the login page
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <ChangePassword
        open={isModalOpen}
        setOpen={setIsModalOpen}
        onSuccess={handlePasswordResetSuccess} // Pass the callback function
      />
    </div>
  );
};

export default ChangePasswordPage;
