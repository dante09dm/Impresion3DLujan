import { useLayoutEffect } from 'react';

const useDocumentTitle = (title) => {
  useLayoutEffect(() => {
    if (title) {
      document.title = title;
    } else {
      document.title = 'Impresión 3D Luján';
    }
  }, [title]);
};

export default useDocumentTitle;
