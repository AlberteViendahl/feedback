"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../../../convex/_generated/api";

export default function PracticePage() {
  const tickets = useQuery(api.tickets.tickets);
  const createTicket = useMutation(api.tickets.create);
  const [title, setTitle] = useState("");

  return (
    <div className="p-8">
      <input className="border" value={title} onChange={(e) => setTitle(e.target.value)} />
      <button onClick={() => createTicket({ title })}>Opret</button>

      {tickets?.map((ticket) => (
        <p key={ticket._id}>{ticket.title}</p>
      ))}
    </div>
  );
}