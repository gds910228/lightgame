import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  addReview as addReviewReducer,
  deleteReview as deleteReviewReducer,
  getAllRatingSummaries,
  getGameRatingSummary,
  getGameReviews,
  loadReviews,
  saveReviews,
  subscribeReviews,
  updateReview as updateReviewReducer,
  type GameReview,
  type RatingSummary,
  type ReviewMutationResult,
  type ReviewsState,
} from '../services/reviewStorage';

interface ReviewsContextType {
  state: ReviewsState;
  addReview: (gameId: string, rating: number, text: string) => ReviewMutationResult;
  updateReview: (reviewId: string, rating: number, text: string) => ReviewMutationResult;
  deleteReview: (reviewId: string) => void;
  getSummary: (gameId: string) => RatingSummary;
  getReviews: (gameId: string) => GameReview[];
  getAllSummaries: () => Map<string, RatingSummary>;
}

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export const ReviewsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ReviewsState>(() => loadReviews());

  useEffect(() => subscribeReviews(() => setState(loadReviews())), []);

  const commit = (next: ReviewsState) => {
    saveReviews(next);
    setState(next);
  };

  const addReview = (gameId: string, rating: number, text: string): ReviewMutationResult => {
    const result = addReviewReducer(loadReviews(), { gameId, rating, text }, Date.now());
    if (!result.error) commit(result.state);
    return result;
  };

  const updateReview = (reviewId: string, rating: number, text: string): ReviewMutationResult => {
    const result = updateReviewReducer(loadReviews(), reviewId, { rating, text }, Date.now());
    if (!result.error) commit(result.state);
    return result;
  };

  const deleteReview = (reviewId: string) => {
    commit(deleteReviewReducer(loadReviews(), reviewId));
  };

  const value: ReviewsContextType = {
    state,
    addReview,
    updateReview,
    deleteReview,
    getSummary: (gameId) => getGameRatingSummary(state, gameId),
    getReviews: (gameId) => getGameReviews(state, gameId),
    getAllSummaries: () => getAllRatingSummaries(state),
  };

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
};

export const useReviews = (): ReviewsContextType => {
  const context = useContext(ReviewsContext);
  if (!context) throw new Error('useReviews must be used within a ReviewsProvider');
  return context;
};
