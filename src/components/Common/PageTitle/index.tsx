import useSettings from '@app/hooks/useSettings';
import { useEffect } from 'react';

interface PageTitleProps {
  title: string | (string | undefined)[];
}

const PageTitle = ({ title }: PageTitleProps) => {
  const settings = useSettings();

  const titleText = `${
    Array.isArray(title) ? title.filter(Boolean).join(' - ') : title
  } - ${settings.currentSettings.applicationTitle}`;

  useEffect(() => {
    document.title = titleText;
  }, [titleText]);

  return null;
};

export default PageTitle;
