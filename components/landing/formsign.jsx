"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import { Mail, Loader, LockKeyhole, UserRound } from "lucide-react";

import { cn } from "@/app/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { useAppDispatch } from "@/app/lib/hooks";
import { setUser } from "@/app/lib/Features/authSlice";
import { useShowToast } from "@/app/hooks/showToast";
import { handleChange } from "@/app/utils/handleChange";
import OptionSelect from "../ui/OptionSelect";
import {
  countryOptions,
} from "@/app/lib/constants/countryOptions";
import GoogleBtn from "@/components/ui/googlebtn";

const ALLOWED_ROLES = ["client", "freelancer"]; // confirm the exact values with your backend
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(countryOptions, "countryOptions");
const Formsign = () => {

  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const role = ALLOWED_ROLES.includes(roleParam) ? roleParam : null;

  const dispatch = useAppDispatch();
  const router = useRouter();
  const showToast = useShowToast();
  const uid = useId();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    country: "",
    activeRole: role,
  });

  const validate = () => {
    if (!role) return "Please choose an account type first";
    if (!data.firstName.trim()) return "Please enter your first name";
    if (!data.lastName.trim()) return "Please enter your last name";
    if (!data.country.trim()) return "Please select your country";
    if (!data.email.trim()) return "Please enter your email";
    if (!EMAIL_REGEX.test(data.email.trim())) return "Please enter a valid email";
    if (!data.password) return "Please enter a password";
    if (data.password.length < 6) return "The password must be at least 6 characters";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // prevent double submit

    const error = validate();
    if (error) {
      showToast({ message: error, type: "warning" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          country: data.country,
          email: data.email.trim(),
          password: data.password,
          role,
        }),
      });

      let response = null;
      try {
        response = await res.json();
      } catch {
        // non-JSON response, handled below
      }

      if (res.ok && response?.data) {
        console.log("Account created successfully", response);
        showToast({ message: "Account created successfully", type: "success" });
        dispatch(setUser(response.data));
        router.push("/");
      } else {
        showToast({
          message: response?.message || "Could not create the account",
          type: "warning",
        });
      }
    } catch {
      showToast({ message: "Connection error. Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledWrapper>
      <form
        className="form md:w-130 w-full mt-10 md:border md:border-gray-600/20 flex flex-col gap-2 bg-[#ffffff] rounded-sm py-5 px-10"
        onSubmit={handleSubmit}
      >
        <h1 className="md:text-2xl text-xl text-center text-[#111111] mb-4">
          Sign up to find work you love
        </h1>

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <div className="flex-column">
              <label htmlFor={`${uid}-firstName`}>First name</label>
            </div>
            <div className="inputForm">
              <UserRound strokeWidth={1} aria-hidden="true" />
              <input
                id={`${uid}-firstName`}
                type="text"
                className="input"
                name="firstName"
                autoComplete="given-name"
                value={data.firstName}
                onChange={(e) => handleChange(e, setData)}
                placeholder="First name"
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex-column">
              <label htmlFor={`${uid}-lastName`}>Last name</label>
            </div>
            <div className="inputForm">
              <UserRound strokeWidth={1} aria-hidden="true" />
              <input
                id={`${uid}-lastName`}
                type="text"
                className="input"
                name="lastName"
                autoComplete="family-name"
                value={data.lastName}
                onChange={(e) => handleChange(e, setData)}
                placeholder="Last name"
              />
            </div>
          </div>
        </div>

        <div className="flex-column">
          <label htmlFor={`${uid}-email`}>Email</label>
        </div>
        <div className="inputForm">
          <Mail strokeWidth={1} aria-hidden="true" />
          <input
            id={`${uid}-email`}
            type="email"
            className="input"
            name="email"
            autoComplete="email"
            value={data.email}
            onChange={(e) => handleChange(e, setData)}
            placeholder="Enter your Email"
          />
        </div>

        <div className="flex-column">
          <label htmlFor={`${uid}-password`}>Password</label>
        </div>
        <div className="inputForm">
          <LockKeyhole strokeWidth={1} aria-hidden="true" />
          <input
            id={`${uid}-password`}
            type="password"
            className="input"
            name="password"
            autoComplete="new-password"
            value={data.password}
            onChange={(e) => handleChange(e, setData)}
            placeholder="Enter your Password"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-gray-700">Country</label>
          <OptionSelect
          value={data.country}
          options={countryOptions}
          placeholder="Select a country"
          onChange={(code) => setData((prev) => ({ ...prev, country: code }))}
          isSearch={true}
        />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 px-4 flex gap-2 items-center text-primary hover:bg-black/70 mt-3 bg-secondary-foreground min-w-full sm:inline-flex",
            loading ? "opacity-50 cursor-not-allowed" : "opacity-100 cursor-pointer"
          )}
        >
          <div className="flex justify-center items-center gap-2">
            <div>Sign Up</div>
            {loading && <Loader size={16} className="animate-spin" aria-hidden="true" />}
          </div>
        </button>

        <div className="flex min-w-full justify-center items-center py-4.5">
          <span className="or text-sm absolute">Or</span>
        </div>
        <div className="min-w-full flex justify-center">
          <GoogleBtn />
        </div>

        <p className="p">
          Already have an account?{" "}
          <Link className="span" href="/login">
            Log in
          </Link>
        </p>
      </form>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  ::placeholder {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
      Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
  }

  .form button {
    align-self: flex-end;
  }

  .flex-column > label {
    color: #151717;
    font-weight: 450;
  }

  .inputForm {
    border: 1.5px solid #ecedec;
    border-radius: 10px;
    height: 50px;
    display: flex;
    align-items: center;
    padding-left: 10px;
    transition: 0.2s ease-in-out;
  }

  .input {
    margin-left: 10px;
    border-radius: 10px;
    border: none;
    min-width: 0;
    flex: 1;
    height: 100%;
  }
  .input:focus {
    outline: none;
  }

  .inputForm:focus-within {
    border: 1.5px solid #333;
  }

  .flex-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10px;
    justify-content: space-between;
  }

  .flex-row > div > label {
    font-size: 14px;
    color: black;
    font-weight: 400;
  }

  .span {
    font-size: 14px;
    margin-left: 5px;
    color: #2d79f3;
    font-weight: 500;
    cursor: pointer;
  }

  .p {
    text-align: center;
    color: black;
    font-size: 14px;
    margin: 5px 0;
  }

  .btn {
    margin-top: 10px;
    width: 100%;
    height: 50px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 500;
    gap: 10px;
    border: 1px solid #ededef;
    background-color: white;
    cursor: pointer;
    transition: 0.2s ease-in-out;
  }

  .btn:hover {
    border: 1px solid #2d79f3;
  }
`;

export default Formsign;