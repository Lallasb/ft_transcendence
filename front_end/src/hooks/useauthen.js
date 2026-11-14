import { useCallback, useState } from "react";

const INITIAL_FORM = {
  username: "",
  email: "",
  password: "",
  answer: "",
};

export default function useAuthen() {
  const [mode, setMode] = useState("in");
  const [form, setForm] = useState(INITIAL_FORM);

  //ey we are using the key  of the files value  as the key name instead  of  just  putign  a random name so nice to handle it like  so evry  fiel  has  its name 

  const setField = useCallback(

    (field) => (event) => {
      setForm((current) => ({
        ...current,
        [field]: event.target.value,
      }));
    },
    [],
  );

// authentificaton integration

  const handleSubmit = useCallback((event) => {
    event.preventDefault();
  }, []);

  return {
    mode,
    setMode,
    form,
    setField,
    handleSubmit,
    isSignUp: mode === "up",
  };
}
