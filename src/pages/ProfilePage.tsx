import { useNavigate } from "react-router";
import { useAuth } from "../context/authContext";
export function ProfilePage() {
  const auth = useAuth();
  const navigate = useNavigate();
  return (
    <section>
      <h1>Профіль</h1>
      <p>
        {auth.user?.firstName} {auth.user?.lastName}
      </p>
      <p>Користувач: {auth.user?.username}</p>
      <p>Email: {auth.user?.email}</p>
      <p>Статус: авторизовано</p>
      <button
        onClick={() => {
          auth.logout();
          navigate("/login");
        }}
      >
        Вийти з акаунта
      </button>
    </section>
  );
}
