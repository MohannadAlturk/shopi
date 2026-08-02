import { useAppStore } from '../store/appStore';

export default function ShopSelector() {
  const { shopPath, shopName, setShopPath } = useAppStore();

  async function handleChange() {
    const newPath = await window.electronAPI.selectShopFolder();
    if (newPath) {
      setShopPath(newPath);
      await window.electronAPI.saveShopPath(newPath);
    }
  }

  return (
    <button
      onClick={handleChange}
      style={{
        background: 'transparent',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        padding: '6px 12px',
        color: 'var(--text-secondary)',
        fontSize: '12px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'border-color 0.15s, color 0.15s',
      }}
      onMouseEnter={(e) => {
        (e.target as HTMLElement).style.borderColor = 'var(--gold)';
        (e.target as HTMLElement).style.color = 'var(--text-primary)';
      }}
      onMouseLeave={(e) => {
        (e.target as HTMLElement).style.borderColor = 'var(--border)';
        (e.target as HTMLElement).style.color = 'var(--text-secondary)';
      }}
    >
      <span>Shop wechseln</span>
    </button>
  );
}
