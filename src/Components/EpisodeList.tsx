import { IEpisode, IEpisodeProps } from '../interfaces';

const EpisodeList = (props: IEpisodeProps) => {
  const {
    episodes,
    toggleFavAction,
    favourites,
    store: { state, dispatch },
  } = props;

  return (
    <>
      {episodes.map((episode: IEpisode) => {
        return (
          <section key={episode.id} className="episode-box">
            {episode.image ? (
              <img src={episode.image.medium} alt={episode.name} />
            ) : (
              <div className="episode-image-missing">No image available</div>
            )}
            <div>{episode.name}</div>
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                Season: {episode.season} Number: {episode.number}
                <button type="button" onClick={() => toggleFavAction(state, dispatch, episode)}>
                  {favourites.find((favourite: IEpisode) => favourite.id === episode.id)
                    ? 'Unfavourite'
                    : 'Favourite'}
                </button>
              </div>
            </section>
          </section>
        );
      })}
    </>
  );
};

export default EpisodeList;
