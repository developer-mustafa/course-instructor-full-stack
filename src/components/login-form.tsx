"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { Button } from "./ui/button";

type Credentials={email:string;password:string};
export function LoginForm() {
  const router=useRouter();
  const {register,handleSubmit,formState:{isSubmitting,errors}}=useForm<Credentials>();
  const [error,setError]=useState("");
  return <form onSubmit={handleSubmit(async (credentials) => {
    setError("");
    try {
      const result=await signIn("credentials",{...credentials,redirect:false,callbackUrl:"/dashboard"});
      if(result?.ok && !result.error) router.push("/dashboard");
      else setError("Could not sign in. Check your credentials and verify your email.");
    } catch {
      setError("Sign-in is temporarily unavailable.");
    }
  })}>
    <label>Email<input type="email" autoComplete="email" required {...register("email",{required:true,maxLength:254})}/></label>
    <label>Password<input type="password" autoComplete="current-password" required {...register("password",{required:true,minLength:12,maxLength:128})}/></label>
    {(errors.email || errors.password) && <p role="alert">Enter an email address and a password of at least 12 characters.</p>}
    {error && <p role="alert">{error}</p>}
    <Button disabled={isSubmitting}>{isSubmitting?"Signing in…":"Sign in"}</Button>
  </form>;
}
