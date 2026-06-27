import SimulatedInbox from "../../components/SimulatedInbox";
import BottomNav from "../../components/BottomNav";

export default function ConnectPage() {
  return (
    <main className="shell">
      <div className="topbar">
        <div className="brand">
          <span className="dot" />
          YouthPay
        </div>
      </div>
      <SimulatedInbox />
      <BottomNav active="/connect" />
    </main>
  );
}
