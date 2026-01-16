import React from "react";
import { useAuth } from "../../context/AuthContext";

export default function GetFriends() {
  const { user } = useAuth();

  return <div></div>;
}
