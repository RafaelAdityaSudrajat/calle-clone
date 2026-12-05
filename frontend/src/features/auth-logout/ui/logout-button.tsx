import { Button } from "@/shared/ui";
import { useLogout } from "../model/use-logout";

export const LogoutButton = () => {
  const { mutate, isPending } = useLogout();

  return (
    <Button variant="secondary" isLoading={isPending} onClick={() => mutate()}>
      Keluar
    </Button>
  );
};