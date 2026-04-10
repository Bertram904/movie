// src/features/movie/controllers/MovieController.js
import MovieModel    from '../models/MovieModel';
import TheaterModel  from '../models/TheaterModel';
import ShowtimeModel from '../models/ShowtimeModel';

const MovieController = {
  async getMovies()              { return MovieModel.getAll(); },
  async getMovieById(id)         { return MovieModel.getById(id); },
  async getTheaters()            { return TheaterModel.getAll(); },
  async getTheaterById(id)       { return TheaterModel.getById(id); },
  async getShowtimes()           { return ShowtimeModel.getAll(); },
  async getShowtimesByMovie(mid) { return ShowtimeModel.getByMovieId(mid); },
  async getShowtimeDetail(id)    { return ShowtimeModel.getById(id); },

  /** Định dạng giá tiền VND */
  formatPrice(amount) {
    if (!amount && amount !== 0) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  },

  /** Định dạng ngày giờ chiếu */
  formatTime(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('vi-VN', {
        weekday: 'short', day: '2-digit', month: '2-digit',
        hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  },

  /** Trả về label màu tag thể loại */
  genreColor(genre) {
    const map = {
      'Sci-Fi':    '#9C27B0',
      'Animation': '#E91E63',
      'Action':    '#F44336',
      'Drama':     '#3F51B5',
      'Comedy':    '#FF9800',
      'Horror':    '#212121',
    };
    return map[genre] || '#757575';
  },
};

export default MovieController;
