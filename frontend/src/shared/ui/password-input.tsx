import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { AuthInput } from "./auth-input";

type PasswordInputProps = Omit<ComponentPropsWithoutRef<typeof AuthInput>, "type" | "endAdornment">;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>((props, ref) => {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? IoEyeOffOutline : IoEyeOutline;

  return (
    <AuthInput
      ref={ref}
      type={visible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          aria-pressed={visible}
          className="text-gray-500 hover:text-gray-800"
        >
          <Icon className="size-5" aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
});
PasswordInput.displayName = "PasswordInput";