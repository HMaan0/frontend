import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GridBackgroundDemo } from "@/components/GridBackgroundDemo";
import { TypewriterEffectSmoothDemo } from "@/components/TyperiterEffectDemo";

const Homepage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  return (
    <div>
      <GridBackgroundDemo></GridBackgroundDemo>{" "}
      <TypewriterEffectSmoothDemo></TypewriterEffectSmoothDemo>
    </div>
  );
};

export default Homepage;
