import StatusMessage from '../components/StatusMessage';
import { TvIcon } from '../components/icons';

const NotFoundPage = () => (
  <>
    <title>Episodic: page not found</title>
    <StatusMessage
      kind="empty"
      icon={<TvIcon size={30} />}
      title="Page not found"
      message="We couldn't find that page or show."
      action={{ to: '/', label: 'Go to the home page' }}
    />
  </>
);

export default NotFoundPage;
