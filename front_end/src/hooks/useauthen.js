import { useCallback, useState } from "react";
import { signUp, signIn } from "../api/authApi.js";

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

  const handleSubmit = useCallback(async(event) => {
    event.preventDefault();
    try{
        if (mode === 'in')
        {
          const data = await signIn(form.username,form.password);
          console.log("signIn response",data);

        }
        else{
          const data = await signUp(
            form.username,
            form.email,
            form.password,
            form.answer
          )
          console.log("signUp response",data);
        }
    }
    catch(error)
    {
      console.error("Authentification Erorr", error)
    }
  }, [mode,form]);

  return {
    mode,
    setMode,
    form,
    setField,
    handleSubmit,
    isSignUp: mode === "up",
  };
}
