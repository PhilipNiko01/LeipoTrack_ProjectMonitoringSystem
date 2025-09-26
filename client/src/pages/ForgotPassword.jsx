import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button, Textbox, Loading } from "../components";
import { useForgotPasswordMutation } from "../redux/slices/api/userApiSlice";

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleForgotPassword = async (data) => {
    try {
      const res = await forgotPassword(data).unwrap();
      toast.success(res.message || "Email sent! Please check your inbox.");
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <div className='w-full min-h-screen flex items-center justify-center bg-gray-100'>
      <form
        onSubmit={handleSubmit(handleForgotPassword)}
        className='bg-white p-6 rounded shadow-md w-full max-w-md'
      >
        <h2 className='text-2xl font-bold text-center text-gray-800 mb-4'>
          Forgot Password
        </h2>
        <p className='text-center text-gray-600 mb-6'>
          Enter your email to reset your password.
        </p>
        <Textbox
          placeholder='you@example.com'
          type='email'
          name='email'
          label='Email Address'
          className='w-full rounded'
          register={register("email", {
            required: "Email Address is required!",
          })}
          error={errors.email ? errors.email.message : ""}
        />
        {isLoading ? (
          <Loading />
        ) : (
          <Button
            type='submit'
            label='Send Reset Link'
            className='w-full bg-blue-600 text-white rounded mt-4'
          />
        )}
      </form>
    </div>
  );
};

export default ForgotPassword;
