import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import React, { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export function CardWithForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get("id");
  const name = searchParams.get("name");
  const [amount, setAmount] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // Handle input change - only allow whole numbers
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only whole numbers (no decimals)
    if (value === "" || /^\d+$/.test(value)) {
      setAmount(value);
      setError("");
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!amount || amount.trim() === "") {
      setError("Please enter an amount");
      toast.error("Amount is required");
      return;
    }

    const numAmount = parseInt(amount, 10);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid whole number greater than 0");
      toast.error("Please enter a valid amount");
      return;
    }

    if (!id) {
      setError("Recipient ID is missing");
      toast.error("Invalid recipient");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/v1/account/transfer`,
        {
          amount: numAmount,
          to: id,
        },
        {
          headers: {
            authorization: "Bearer " + localStorage.getItem("token"),
          },
        }
      );

      // Check if payment was successful or declined
      const responseMsg = response.data.msg || "";
      const isSuccess =
        responseMsg.toLowerCase().includes("success") ||
        responseMsg.toLowerCase().includes("transfer") ||
        response.status === 200;

      if (
        isSuccess &&
        !responseMsg.toLowerCase().includes("declined") &&
        !responseMsg.toLowerCase().includes("failed") &&
        !responseMsg.toLowerCase().includes("error")
      ) {
        // Success - redirect to dashboard
        toast.success(responseMsg || "Payment sent successfully!");
        setAmount("");
        setError("");

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } else {
        // Payment declined or failed
        const errorMessage =
          responseMsg || "Payment was declined. Please try again.";
        setError(errorMessage);
        toast.error(errorMessage);
        // Do NOT redirect on failure
      }
    } catch (err) {
      // Error handling - payment declined or network error
      let errorMessage = "Payment was declined. Please try again.";

      if (axios.isAxiosError(err)) {
        errorMessage = err.response?.data?.msg || err.message || errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      // Do NOT redirect on error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-200px)] p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Send Money</CardTitle>
          <CardDescription>
            Transfer to <span className="font-semibold">{name || "User"}</span>
          </CardDescription>
          {id && (
            <CardDescription className="text-xs text-muted-foreground">
              ID: {id}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="amount">Amount (USD)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="amount"
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={amount}
                    onChange={handleAmountChange}
                    className={`pl-8 ${error ? "border-destructive" : ""}`}
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
                {error && (
                  <p className="text-sm text-destructive mt-1 font-medium">
                    {error}
                  </p>
                )}
                {amount && !error && (
                  <p className="text-sm text-muted-foreground">
                    You are sending ${parseInt(amount, 10) || 0} to {name}
                  </p>
                )}
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between gap-4">
          <Button
            variant="outline"
            asChild
            disabled={isLoading}
            className="flex-1"
          >
            <Link to={"/dashboard"}>Cancel</Link>
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !amount || parseInt(amount, 10) <= 0}
            className="flex-1"
          >
            {isLoading ? "Sending..." : "Send Money"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
