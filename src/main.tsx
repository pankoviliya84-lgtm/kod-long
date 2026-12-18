import { createRoot } from 'react-dom/client';
import vkBridge from '@vkontakte/vk-bridge';
import { AppConfig } from './AppConfig';

async function boot() {
  if (vkBridge.isEmbedded()) {
    await Promise.race([
      vkBridge.send('VKWebAppInit').catch(() => undefined),
      new Promise(resolve => setTimeout(resolve, 3000)),
    ]);
  }
  createRoot(document.getElementById('root')!).render(<AppConfig />);
}
void boot();
