/* One visitor's play: the current game, undo, the best score and the armed blast.
   Everything that happens is reported through notify(event, details). */
import { blastAt, createGame, placements, placePiece } from './rules.js';

const UNDO_LIMIT = 30;

export function createPlay({ game = createGame(), best = 0, notify = () => {} } = {}) {
  let history = [];

  const play = {
    game,
    best,
    moves: [[], []], // where each tray piece fits
    armed: false, // the next touch of the board aims a blast
    over: false,
    get canUndo() {
      return history.length > 0;
    },

    // Call once after construction, when the listeners are ready.
    begin: () => settle(),

    place(index, cells) {
      remember();
      play.armed = false;
      notify('placed', placePiece(play.game, index, cells));
      settle();
    },

    blast(row, column) {
      if (!play.game.bombs) return;
      remember();
      play.armed = false;
      notify('blasted', blastAt(play.game, row, column));
      settle();
    },

    toggleBlast() {
      play.armed = !play.armed && play.game.bombs > 0;
      notify('armed');
      notify('change');
    },

    undo() {
      if (!history.length) return;
      play.game = JSON.parse(history.pop());
      play.armed = false;
      notify('replaced');
      settle();
    },

    /** Continues with a game from another tab; there is nothing to undo here. */
    adopt(other) {
      history = [];
      play.game = other;
      play.armed = false;
      notify('replaced');
      settle(true);
    },

    restart() {
      if (play.over) history = [];
      else remember();
      play.game = createGame();
      play.armed = false;
      notify('replaced');
      settle();
    },
  };

  function remember() {
    history.push(JSON.stringify(play.game));
    if (history.length > UNDO_LIMIT) history.shift();
  }

  function settle(adopted = false) {
    const { score, bombs, tray, grid } = play.game;
    play.moves = tray.map((piece) => placements(grid, piece));
    const stuck = play.moves.every((list) => !list.length);
    const record = score > 0 && score >= play.best;
    play.over = stuck && !bombs;
    play.best = Math.max(play.best, score);
    if (play.over) notify('over', { record, adopted });
    else if (stuck) {
      play.armed = true;
      notify('stuck');
    }
    notify('change');
  }

  return play;
}
