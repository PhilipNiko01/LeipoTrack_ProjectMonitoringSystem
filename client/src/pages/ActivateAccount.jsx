import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useActivateUserMutation } from "../redux/slices/api/userApiSlice";
import { toast } from "sonner";
import { Button, Loading } from "../components";

const ActivateAccount = () => {
  const { token } = useParams(); // Extract token from URL
  const [activateUser, { isSuccess, isError, error, isLoading }] = useActivateUserMutation();
  const navigate = useNavigate(); // Navigation hook
  const [isActivated, setIsActivated] = useState(false); // Track activation status

  // Automatically activate the account on component mount
  useEffect(() => {
    const activate = async () => {
      try {
        const response = await activateUser({ token }).unwrap();
        setIsActivated(true);
        toast.success(response.message || "Account activated successfully!");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to activate account.");
      }
    };

    if (token) {
      activate();
    }
  }, [token, activateUser]);

  // Handle navigation to login page
  const handleGoToLogin = () => {
    navigate("/log-in");
  };

  return (
    <div className='w-full min-h-screen flex items-center justify-center flex-col lg:flex-row bg-[#f3f4f6] dark:bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#302943] via-slate-900 to-black'>
      <div className='w-full md:w-auto flex gap-0 md:gap-40 flex-col md:flex-row items-center justify-center'>
        <div className='h-full w-full lg:w-2/3 flex flex-col items-center justify-center'>
          <div className='w-full md:max-w-lg 2xl:max-w-3xl flex flex-col items-center justify-center gap-5 md:gap-y-10 2xl:-mt-20'>
            <span className='flex gap-1 py-1 px-3 border rounded-full text-sm md:text-base dark:border-gray-700 dark:text-blue-400 border-gray-300 text-gray-600'>
              Manage all your tasks in one place!
            </span>
            <p className='flex flex-col gap-0 md:gap-4 text-4xl md:text-6xl 2xl:text-7xl font-black text-center dark:text-gray-400 text-blue-700'>
              <span>LEiPoTrack</span>
              <span>Project Manager</span>
            </p>
          </div>
        </div>

        <div className='w-full md:w-1/3 p-4 md:p-1 flex flex-col justify-center items-center'>
          <div className='form-container w-full md:w-[400px] flex flex-col gap-y-8 bg-white dark:bg-slate-900 px-10 pt-14 pb-14'>
            <div>
              <p className='text-blue-600 text-3xl font-bold text-center'>Activate Your Account</p>
              <p className='text-center text-base text-gray-700 dark:text-gray-500'>Keep all your credentials safe!</p>
            </div>
            <div className='flex flex-col gap-y-5'>
              {isLoading ? (
                <Loading message="Activating your account..." />
              ) : isActivated ? (
                <div className="flex flex-col items-center gap-4">
                  <p>Your account has been activated!</p>
                  <Button
                    label="Go to Login"
                    onClick={handleGoToLogin}
                    className="bg-blue-500 text-white px-6 py-2 rounded-md"
                  />
                </div>
              ) : (
                <p className="text-red-500 text-center">
                  {isError ? error?.data?.message || "Failed to activate account." : ""}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivateAccount;
