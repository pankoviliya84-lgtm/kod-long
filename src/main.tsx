import { createRoot } from 'react-dom/client';
import vkBridge from '@vkontakte/vk-bridge';
import { AppConfig } from './AppConfig';

if (vkBridge.isWebView()) {
  vkBridge.send('VKWebAppInit').catch(() => {
    // приложение продолжает работать в деморежиме
  });
}

createRoot(document.getElementById('root')!).render(<AppConfig />);
