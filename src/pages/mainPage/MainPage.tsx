import { LinkToGoods } from "../../components/LinkToGoods";
import { getToken } from "../../lib/auth";
import { LoginForm } from "../../LoginForm";

export const MainPage = () => {
  const isAuthorized = Boolean(getToken());
  return isAuthorized ? <LinkToGoods /> : <LoginForm />;
};
