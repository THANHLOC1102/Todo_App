import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "@/context/ThemeContext";
import NotificationBell from "./NotificationBell";

const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative text-center">
      <div className="absolute top-0 right-0 flex items-center gap-1">
        <NotificationBell />
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Chuyển giao diện sáng/tối"
        >
          {theme === "dark" ? (
            <Sun className="size-5" />
          ) : (
            <Moon className="size-5" />
          )}
        </Button>
      </div>

      <h1 className="text-2xl font-bold text-transparent bg-primary bg-clip-text">
        TodoX
      </h1>
    </div>
  );
};

export default Header;
