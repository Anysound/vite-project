import { Link } from "react-router-dom";
import "./LinkToGoods.scss";

export const LinkToGoods = () => {
  return (
    <div className="link-to-goods">
      <h2 className="link-to-goods__title">Вы авторизованы</h2>
      <p className="link-to-goods__subtitle">Перейдите в каталог товаров</p>
      <Link to="/goods" className="link-to-goods__btn">
        Перейти к товарам
      </Link>
    </div>
  );
};
