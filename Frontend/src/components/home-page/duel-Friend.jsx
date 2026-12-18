import { useEffect, useState } from "react";

export default function DuelFriend({ socket, connected }) {
  const [friends, setFriends] = useState([]);
  const [friendId, setFriendId] = useState("");
  const [invite, setInvite] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const apiBaseUrl =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

    async function loadFriends() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/user/friendlist`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load friends.");
        const data = await response.json();
        setFriends(data.data);
      } catch (error) {
        if (!controller.signal.aborted) setStatus(error.message);
      }
    }

    loadFriends();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const receiveStatus = ({ message }) => setStatus(message);
    socket.on("duel:invite:received", setInvite);
    socket.on("duel:invite:status", receiveStatus);
    return () => {
      socket.off("duel:invite:received", setInvite);
      socket.off("duel:invite:status", receiveStatus);
    };
  }, [socket]);

  function respond(accept) {
    socket.emit("duel:invite:respond", { inviteId: invite.inviteId, accept });
    setInvite(null);
  }

  return (
    <div className="space-y-3 border-t border-slate-800 pt-4 text-left text-sm">
      <label htmlFor="duel-friend" className="block text-slate-300">
        Challenge a friend
      </label>
      <div className="flex gap-2">
        <select
          id="duel-friend"
          value={friendId}
          onChange={(event) => setFriendId(event.target.value)}
          className="min-w-0 flex-1 rounded border border-slate-700 bg-slate-900 p-2 text-white"
        >
          <option value="">Select a friend</option>
          {friends.map((friend) => (
            <option key={friend._id} value={friend._id}>{friend.fullName}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={!connected || !friendId}
          onClick={() => socket.emit("duel:invite", friendId)}
          className="rounded bg-slate-700 px-3 text-white disabled:opacity-50"
        >
          Invite
        </button>
      </div>
      {invite && (
        <div className="flex flex-wrap items-center gap-2 text-white">
          <p>{invite.name} challenged you to a duel.</p>
          <button disabled={!connected} onClick={() => respond(true)} className="text-emerald-400">
            Accept
          </button>
          <button disabled={!connected} onClick={() => respond(false)} className="text-slate-400">
            Decline
          </button>
        </div>
      )}
      {status && <p role="status" className="text-slate-400">{status}</p>}
    </div>
  );
}
