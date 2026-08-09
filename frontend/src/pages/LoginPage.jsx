import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@base-ui/react";
import { useAuth } from "@/context/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      toast.success("Đăng nhập thành công");
      navigate("/");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="flex items-center justify-center w-full h-screen bg-background px-4">
      <Card className="w-full max-w-sm p-6 border-0 shadow-custom-lg bg-gradient-card">
        <h1 className="mb-1 text-2xl font-bold text-center text-transparent bg-primary bg-clip-text">
          TodoX
        </h1>
        <p className="mb-6 text-sm text-center text-muted-foreground">
          Đăng nhập để tiếp tục
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 px-3 text-sm border rounded-lg bg-slate-50 dark:bg-white/5 border-border/50 outline-none focus:border-primary/50"
          />
          <Input
            type="password"
            placeholder="Mật khẩu"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-10 px-3 text-sm border rounded-lg bg-slate-50 dark:bg-white/5 border-border/50 outline-none focus:border-primary/50"
          />
          <Button type="submit" variant="gradient" disabled={loading} className="mt-1">
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>

        <p className="mt-4 text-sm text-center text-muted-foreground">
          Chưa có tài khoản?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Đăng ký
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
