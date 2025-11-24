import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CardWithForm } from "@/components/CardWithFormDemo";

const Sendpage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/signin");
    }
  }, [navigate]);

  return (
    <div>
      <CardWithForm></CardWithForm>
    </div>
  );
};

export default Sendpage;
