import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    title: 'Subordinate',
    role: 'User', // default to 'User'
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('/api/User/register', formData);
      toast.success("Account activation link has been sent to your email");
      setMessage(response.data.message);
      navigate("/log-in"); // Redirect to login after successful signup
    } catch (error) {
      setMessage(error.response?.data.message || 'Registration failed');
    }
  };

  return (
    <div className='w-full min-h-screen flex items-center justify-center flex-col lg:flex-row bg-[#f3f4f6] dark:bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#302943] via-slate-900 to-black'>
      <div className='w-full md:w-auto flex gap-0 md:gap-40 flex-col md:flex-row items-center justify-center'>
        <div className='h-full w-full lg:w-2/3 flex flex-col items-center justify-center'>
          <div className='w-full md:max-w-lg 2xl:max-w-3xl flex flex-col items-center justify-center gap-5 md:gap-y-10 2xl:-mt-20'>
            <span className='flex gap-1 py-1 px-3 border rounded-full text-sm md:text-base dark:border-gray-700 dark:text-blue-400 border-gray-300 text-gray-600'>
              Join us and manage your tasks effortlessly!
            </span>
            <p className='flex flex-col gap-0 md:gap-4 text-4xl md:text-6xl 2xl:text-7xl font-black text-center dark:text-gray-400 text-blue-700'>
              <span>LEiPoTrack</span>
              <span>Sign Up</span>
            </p>

            <div className='cell'>
              <div className='circle rotate-in-up-left'></div>
            </div>
          </div>
        </div>

        <div className='w-full md:w-1/3 p-4 md:p-1 flex flex-col justify-center items-center'>
          <form
            onSubmit={handleSubmit}
            className='form-container w-full md:w-[400px] flex flex-col gap-y-8 bg-white dark:bg-slate-900 px-10 pt-14 pb-14'
          >
            <div>
              <p className='text-blue-600 text-3xl font-bold text-center'>
                Create an Account
              </p>
              <p className='text-center text-base text-gray-700 dark:text-gray-500'>
                Manage all your projects in one place!
              </p>
            </div>
            <div className='flex flex-col gap-y-1'>
              <label className='text-gray-700 dark:text-gray-500 '>Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className='w-full rounded-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100'
              />
              <label className='text-gray-700 dark:text-gray-500'>Email:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className='w-full rounded-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100'
              />
              <label className='text-gray-700 dark:text-gray-500'>Password:</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className='w-full rounded-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100'
              />
              <label className='text-gray-700 dark:text-gray-500'>Role:</label>
              <select
                name="role"
                value={formData.role}
                onChange={(e) => {
                  const selectedRole = e.target.value;
                  setFormData({
                    ...formData,
                    role: selectedRole,
                    title: selectedRole === 'Team Lead' ? 'Team Leader' : 'Subordinate', // Set title based on selected role
                  });
                }}
                className='w-full rounded-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100'
              >
                <option value="User">User</option>
                <option value="Team Lead">Team Lead</option>
              </select>

              <label className='text-gray-700 dark:text-gray-500'>Title:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                readOnly
                className='w-full rounded-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100'
              />
              <p className='text-sm text-gray-600'>
                Already have an account?
                <a href='/log-in' className='text-sm text-blue-600 hover:underline cursor-pointer ml-1'>
                  Login
                </a>
              </p>
            </div>
            <button
              type="submit"
              className='w-full h-10 bg-blue-700 text-white rounded-full mt-4'
            >
              Register
            </button>
            {message && (
              <p className='text-center mt-4 text-sm text-red-500'>
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;
