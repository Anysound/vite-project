import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getToken, removeToken } from "../../lib/auth";
import { productsResponseSchema } from "../../lib/api";
import {
  buildProductsUrl,
  formatPrice,
  LIMIT,
  loadLocalGoods,
  newGoodToProduct,
  pageWindow,
  sortProducts,
} from "../../lib/goodsHelpers";
import {
  addGood,
  cycleSort,
  filterLocalGoods,
  logout,
  toggleAllSelection,
  toggleOneSelection,
} from "../../lib/goodsHandlers";
import type { NewGood } from "../../lib/addGoodSchema";
import { AddGoodModal } from "../../components/AddGoodModal";
import { Toast } from "../../components/Toast";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import type {
  Product,
  SortColumn,
  SortKey,
  SortState,
} from "../../types/goods";
import {
  IcoChevron,
  IcoMore,
  IcoPlus,
  IcoRefresh,
  IcoSearch,
  IcoSort,
} from "../../icons";
import "./GoodsPage.scss";

const SORT_COLUMNS: SortColumn[] = [
  { key: "title", label: "Наименование", align: "" },
  { key: "brand", label: "Вендор", align: "" },
  { key: "sku", label: "Артикул", align: "" },
  { key: "rating", label: "Оценка", align: "--center" },
  { key: "price", label: "Цена, ₽", align: "--right" },
];

export const GoodsPage = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // debounced value
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [sort, setSort] = useLocalStorage<SortState | null>("goods-sort", null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localGoods, setLocalGoods] = useState<NewGood[]>(() =>
    loadLocalGoods()
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search → reset to page 1 on new query
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  // Fetch products from API
  useEffect(() => {
    const token = getToken();

    // No token → redirect to login immediately
    if (!token) {
      removeToken();
      navigate("/");
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        const res = await fetch(buildProductsUrl(query, page), {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (cancelled) return;

        if (res.status === 401) {
          removeToken();
          navigate("/");
          return;
        }
        if (!res.ok) throw new Error("Ошибка загрузки товаров");

        const raw: unknown = await res.json();
        if (cancelled) return;

        const data = productsResponseSchema.parse(raw);
        setProducts(data.products);
        setTotal(data.total);
        setSelected(new Set());
        setError(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (err instanceof Error && err.name === "ZodError") {
          setError("Сервер вернул неожиданный формат данных");
        } else {
          setError(err instanceof Error ? err.message : "Неизвестная ошибка");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    setLoading(true);
    queueMicrotask(fetchProducts);

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, query]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleLogout = useCallback(() => {
    navigate(logout());
  }, [navigate]);

  const handleRefresh = useCallback(() => {
    setSearch("");
    setQuery("");
    setPage(1);
    setSort(null);
  }, [setSort]);

  const handleSort = useCallback(
    (key: SortKey) => setSort((prev) => cycleSort(prev, key)),
    [setSort]
  );

  const handleToggleAll = useCallback(
    () =>
      setSelected(
        toggleAllSelection(
          products,
          products.every((p) => selected.has(p.id))
        )
      ),
    [products, selected]
  );

  const handleToggleOne = useCallback(
    (id: number) => setSelected((prev) => toggleOneSelection(prev, id)),
    []
  );

  const handleOpenModal = useCallback(() => setIsModalOpen(true), []);
  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);
  const handleCloseToast = useCallback(() => setToastMsg(null), []);

  const handleSave = useCallback((good: NewGood) => {
    setLocalGoods((prev) => addGood(good, prev));
    setIsModalOpen(false);
    setToastMsg("Товар успешно добавлен");
  }, []);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
    []
  );

  const handlePrevPage = useCallback(() => setPage((p) => p - 1), []);
  const handleNextPage = useCallback(() => setPage((p) => p + 1), []);
  const handleGoToPage = useCallback((p: number) => setPage(p), []);

  // ── Derived values ────────────────────────────────────────────────────────
  const allChecked =
    products.length > 0 && products.every((p) => selected.has(p.id));
  const someChecked = products.some((p) => selected.has(p.id)) && !allChecked;

  const displayProducts = useMemo(() => {
    const filteredLocal = filterLocalGoods(localGoods, query).map(
      newGoodToProduct
    );
    return sortProducts([...products, ...filteredLocal], sort);
  }, [localGoods, products, sort, query]);

  const totalPages = Math.ceil(total / LIMIT);
  const pages = pageWindow(page, totalPages);
  const from = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const to = Math.min(page * LIMIT, total);

  const sortState = (key: SortKey): "none" | "asc" | "desc" =>
    sort?.key === key ? sort.dir : "none";

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="gp">
      {isModalOpen && (
        <AddGoodModal onClose={handleCloseModal} onSave={handleSave} />
      )}
      {toastMsg && <Toast message={toastMsg} onClose={handleCloseToast} />}

      {/* Top header */}
      <header className="gp-header">
        <h1 className="gp-header__title">Товары</h1>

        <div className="gp-search">
          <IcoSearch />
          <input
            value={search}
            onChange={handleSearchChange}
            placeholder="Найти"
            aria-label="Поиск товаров"
          />
        </div>

        <button className="gp-logout" onClick={handleLogout} aria-label="Выйти из аккаунта">
          Выйти
        </button>
      </header>

      {/* Main content */}
      <main className="gp-main">
        <div className="gp-card">
          {/* Section bar */}
          <div className="gp-section-bar">
            <span className="gp-section-bar__title">Все позиции</span>
            <div className="gp-section-bar__actions">
              <button
                className="gp-icon-btn"
                onClick={handleRefresh}
                title="Обновить"
                aria-label="Обновить список"
              >
                <IcoRefresh />
              </button>
              <button
                className="gp-add-btn"
                onClick={handleOpenModal}
                aria-label="Добавить товар"
              >
                <IcoPlus /> Добавить
              </button>
            </div>
          </div>

          {/* Status messages */}
          {error && <p className="gp-msg gp-msg--error">{error}</p>}
          {loading && <p className="gp-msg">Загрузка...</p>}

          {/* Empty state */}
          {!loading && !error && displayProducts.length === 0 && (
            <div className="gp-empty">
              <p className="gp-empty__title">Ничего не найдено</p>
              <p className="gp-empty__text">
                {query
                  ? `По запросу «${query}» товаров не найдено`
                  : "Список товаров пуст"}
              </p>
            </div>
          )}

          {/* Table */}
          {!loading && !error && displayProducts.length > 0 && (
            <table className="gp-table">
              <thead>
                <tr>
                  <th className="gp-table__th gp-table__th--check">
                    <input
                      type="checkbox"
                      className="gp-checkbox"
                      checked={allChecked}
                      ref={(el) => {
                        if (el) el.indeterminate = someChecked;
                      }}
                      onChange={handleToggleAll}
                      aria-label="Выбрать все товары"
                    />
                  </th>

                  {SORT_COLUMNS.map(({ key, label, align }) => (
                    <th
                      key={key}
                      className={`gp-table__th gp-table__th--sortable${
                        align ? ` gp-table__th${align}` : ""
                      }`}
                      onClick={() => handleSort(key)}
                    >
                      {label} <IcoSort state={sortState(key)} />
                    </th>
                  ))}

                  <th className="gp-table__th" />
                </tr>
              </thead>

              <tbody>
                {displayProducts.map((p) => {
                  const isSelected = selected.has(p.id);
                  return (
                    <tr
                      key={p.id}
                      className={`gp-table__row${
                        isSelected ? " gp-table__row--selected" : ""
                      }`}
                    >
                      <td className="gp-table__td gp-table__td--check">
                        <input
                          type="checkbox"
                          className="gp-checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleOne(p.id)}
                          aria-label={`Выбрать ${p.title}`}
                        />
                      </td>

                      <td className="gp-table__td">
                        <div className="gp-product">
                          <img
                            className="gp-product__thumb"
                            src={p.thumbnail}
                            alt={p.title}
                          />
                          <div>
                            <div className="gp-product__name">{p.title}</div>
                            <div className="gp-product__cat">{p.category}</div>
                          </div>
                        </div>
                      </td>

                      <td className="gp-table__td gp-table__td--vendor">
                        {p.brand ?? "—"}
                      </td>
                      <td className="gp-table__td gp-table__td--sku">
                        {p.sku ?? "—"}
                      </td>

                      <td className="gp-table__td gp-table__td--center">
                        <span
                          className={`gp-rating${
                            p.rating < 3.4 ? " gp-rating--low" : ""
                          }`}
                        >
                          {p.rating.toFixed(1)}/5
                        </span>
                      </td>

                      <td className="gp-table__td gp-table__td--right gp-table__td--price">
                        {formatPrice(p.price)}
                      </td>

                      <td className="gp-table__td gp-table__td--actions">
                        <button
                          className="gp-btn-add"
                          title="Добавить"
                          aria-label={`Добавить ${p.title}`}
                        >
                          <IcoPlus />
                        </button>
                        <button
                          className="gp-btn-more"
                          title="Ещё"
                          aria-label={`Действия для ${p.title}`}
                        >
                          <IcoMore />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Footer */}
          {!loading && !error && displayProducts.length > 0 && (
            <div className="gp-footer">
              <span className="gp-footer__info">
                Показано{" "}
                <b>
                  {from}–{to}
                </b>{" "}
                из <b>{total}</b>
              </span>

              <div className="gp-pagination">
                <button
                  className="gp-pagination__arrow"
                  disabled={page === 1}
                  onClick={handlePrevPage}
                  aria-label="Предыдущая страница"
                >
                  <IcoChevron dir="left" />
                </button>

                {pages.map((p) => (
                  <button
                    key={p}
                    className={`gp-pagination__page${
                      p === page ? " gp-pagination__page--active" : ""
                    }`}
                    onClick={() => handleGoToPage(p)}
                    aria-label={`Страница ${p}`}
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </button>
                ))}

                <button
                  className="gp-pagination__arrow"
                  disabled={page === totalPages || totalPages === 0}
                  onClick={handleNextPage}
                  aria-label="Следующая страница"
                >
                  <IcoChevron dir="right" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
