import React, { useState } from "react";
import { Lock, Loader, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

interface LoginProps {
  onLoginSuccess: (token: string) => void;
}

// Zod login validation schema
const loginSchema = z.object({
  email: z.string()
    .optional()
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: "Adresse email invalide.",
    }),
  password: z.string().min(4, { message: "Le mot de passe doit comporter au moins 4 caractères." }),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function Login({ onLoginSuccess }: LoginProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange", // real-time visual feedback!
  });

  const onSubmit = async (data: LoginInput) => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: data.email?.trim() || undefined, 
          password: data.password 
        }),
      });

      const resData = await res.json();

      if (res.ok && resData.success) {
        localStorage.setItem("golden_circle_admin_token", resData.token);
        onLoginSuccess(resData.token);
      } else {
        setError(resData.error || "Identifiants de connexion incorrects.");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur de connexion avec le serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-neon-violet-950/20 rounded-3xl border border-neon-violet-100 dark:border-neon-violet-900/30 shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-neon-violet-50 text-neon-violet-600 rounded-2xl mb-2">
            <Lock size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#1e0024] dark:text-[#FAF6F0]">Espace Administrateur</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Identifiez-vous pour gérer les commandes, actualiser les stocks et configurer votre boutique.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-semibold text-center leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label
                htmlFor="email"
                className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0]"
              >
                Adresse Email (Supabase)
              </label>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">Optionnel (Fallback)</span>
            </div>
            <input
              id="email"
              type="text"
              {...register("email")}
              placeholder="votre-compte@goldencircle.com"
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 transition-all ${
                errors.email 
                  ? "border-red-400 focus:ring-red-500" 
                  : touchedFields.email && !errors.email 
                    ? "border-[#7A8B5C] focus:ring-[#7A8B5C]" 
                    : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-[10px] uppercase tracking-widest font-extrabold text-[#1e0024] dark:text-[#FAF6F0] block mb-2"
            >
              Mot de passe secret
            </label>
            <input
              id="password"
              type="password"
              {...register("password")}
              placeholder="••••••••••••••"
              className={`w-full px-4 py-3 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 bg-[#FAF6F0]/25 transition-all ${
                errors.password 
                  ? "border-red-400 focus:ring-red-500" 
                  : touchedFields.password && !errors.password 
                    ? "border-[#7A8B5C] focus:ring-[#7A8B5C]" 
                    : "border-neon-violet-200 dark:border-neon-violet-800 focus:ring-neon-violet-500"
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-[10px] mt-1 font-semibold">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#1e0024] text-white hover:bg-[#2a0033] rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            {loading ? (
              <Loader size={16} className="animate-spin text-neon-violet-400" />
            ) : (
              <>
                Se connecter
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100 dark:border-neon-violet-900/30">
          <p className="text-[9px] text-slate-400 max-w-[320px] mx-auto leading-normal">
            Saisissez votre email et mot de passe de gérant enregistrés sur Supabase Auth, ou entrez uniquement le mot de passe local pour le mode secours.
          </p>
        </div>
      </div>
    </div>
  );
}
