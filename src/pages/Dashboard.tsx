import axios from "axios";
import { useEffect, useState } from "react";
import { PlaceholdersAndVanishInput } from "../components/ui/placeholders-and-vanish-input";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
interface ButtonDemoProps {
  id: string;
  firstName: string;
}

interface User {
  _id: string;
  firstName: string;
}

export function ButtonDemo({ id, firstName }: ButtonDemoProps) {
  return (
    <Button asChild variant="default" className="w-full sm:w-auto">
      <Link to={`/send?id=${id}&name=${firstName}`}>Send Money</Link>
    </Button>
  );
}
const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUsers] = useState<User[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [currentUserId, setCurrentUserId] = useState<string>("");

  const [filter, setFilter] = useState<string>("");

  // Check authentication on component mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/signin");
    }
  }, [navigate]);

  // Get current user's ID and balance
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    // First, try to get user ID from localStorage (stored during signin)
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setCurrentUserId(storedUserId);
    }

    // Get balance
    axios
      .get(`${BACKEND_URL}/api/v1/account/balance`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      })
      .then((response) => {
        setBalance(response.data.msg);
        // If the response includes user ID, use it (overrides localStorage)
        if (response.data.userId || response.data._id) {
          const userId = response.data.userId || response.data._id;
          setCurrentUserId(userId);
          localStorage.setItem("userId", userId);
        }
      })
      .catch(() => {
        // If balance endpoint fails, we'll use firstname filtering as fallback
      });
  }, []);

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/v1/user/bulk?filter=` + filter)
      .then((response) => {
        const allUsers = response.data.user || [];
        // Filter out current user if we have their ID
        if (currentUserId) {
          const filteredUsers = allUsers.filter(
            (u: User) => u._id !== currentUserId
          );
          setUsers(filteredUsers);
        } else {
          // If we don't have current user ID yet, try to filter by firstname match
          const currentFirstName = localStorage.getItem("firstname");
          if (currentFirstName) {
            const filteredUsers = allUsers.filter(
              (u: User) => u.firstName !== currentFirstName
            );
            setUsers(filteredUsers);
          } else {
            setUsers(allUsers);
          }
        }
      });
  }, [filter, currentUserId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      return; // Don't make API call if not authenticated
    }

    axios
      .get(`${BACKEND_URL}/api/v1/account/balance`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      })
      .then((response) => {
        setBalance(response.data.msg);
      });
  }, []);
  const placeholders = ["Harshdeep", "John", "Basil", "Charles", "Wilton"];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
    setFilter(e.target.value);
  };
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("submitted");
  };
  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* User Info Card */}
        <Card className="mb-8 mt-4">
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl text-center">
              Your Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-8">
              <div className="text-center md:text-left">
                <p className="text-sm md:text-base text-muted-foreground mb-1">
                  Balance
                </p>
                <p className="text-2xl md:text-3xl font-bold">
                  ${Math.round(balance)}
                </p>
              </div>
              <div className="text-center md:text-right">
                <p className="text-sm md:text-base text-muted-foreground mb-1">
                  Welcome back,
                </p>
                <p className="text-xl md:text-2xl font-semibold">
                  {localStorage.getItem("firstname") || "User"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Section */}
        <div className="flex flex-col justify-center items-center px-4 mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-6 text-center dark:text-white text-black">
            Find Users
          </h2>
          <PlaceholdersAndVanishInput
            placeholders={placeholders}
            onChange={handleChange}
            onSubmit={onSubmit}
          />
        </div>

        {/* Users List */}
        <div className="space-y-4">
          {user.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">
                  No users found. Try searching for a user.
                </p>
              </CardContent>
            </Card>
          ) : (
            user.map((Each) => {
              return (
                <Card
                  key={Each._id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-4 md:p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="flex items-center w-full sm:w-auto">
                        <div className="bg-primary/10 dark:bg-primary/20 rounded-lg px-4 py-3 w-full sm:w-auto">
                          <p className="text-lg md:text-xl font-semibold text-center sm:text-left">
                            {Each.firstName}
                          </p>
                        </div>
                      </div>
                      <div className="w-full sm:w-auto flex justify-center sm:justify-end">
                        <ButtonDemo id={Each._id} firstName={Each.firstName} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
