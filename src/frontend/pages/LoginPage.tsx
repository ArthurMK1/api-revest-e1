import { useState } from "react";
import { login, register } from "../services/authService";
import { useAuth } from "../store/authStore";
import { useToast } from "../store/toastStore";

interface Props {
  onNavigate: (route: string) => void;
}

export default function LoginPage({ onNavigate }: Props) {
  const { login: signIn } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        const data = await login(email.trim(), password);
        signIn(data.user, data.token);
        showToast(`Bem-vinda de volta, ${data.user.name}.`, "success");
      } else {
        await register(name.trim(), email.trim(), password);
        showToast("Conta criada com sucesso. Faça login para continuar.", "success");
        setMode("login");
        setIsSubmitting(false);
        return;
      }
      onNavigate("#/");
    } catch (err) {
      console.error("Erro de autenticação:", err);
      showToast(
        err instanceof Error ? err.message : "Erro ao autenticar.",
        "error"
      );
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full border border-line px-4 py-2.5 text-sm outline-none transition focus:border-ink";

  return (
    <main className="mx-auto flex max-w-md flex-col px-6 py-16 md:py-24">
      <h1 className="font-display text-4xl">
        {mode === "login" ? "Entrar" : "Criar conta"}
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        {mode === "login"
          ? "Acesse sua conta para gerenciar o acervo."
          : "Cadastre-se para cadastrar e editar peças."}
      </p>

      <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
        {mode === "register" && (
          <div>
            <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
              Nome
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`mt-2 ${inputClass}`}
              placeholder="Seu nome"
              required
            />
          </div>
        )}

        <div>
          <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mt-2 ${inputClass}`}
            placeholder="voce@exemplo.com"
            required
          />
        </div>

        <div>
          <label className="text-xs font-medium tracking-widest uppercase text-ink-soft">
            Senha
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`mt-2 ${inputClass}`}
            placeholder="Mínimo de 6 caracteres"
            minLength={6}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 bg-ink px-6 py-3 text-xs font-medium tracking-widest uppercase text-white transition hover:bg-ink-soft disabled:opacity-50"
        >
          {isSubmitting
            ? "Aguarde..."
            : mode === "login"
              ? "Entrar"
              : "Criar conta"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-ink-soft">
        {mode === "login" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="underline underline-offset-2 transition hover:text-ink"
        >
          {mode === "login" ? "Cadastre-se" : "Entrar"}
        </button>
      </p>
    </main>
  );
}
