import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

// Hash history: GitHub Pages has no fallback to index.html for deep links.
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/review', name: 'review', component: () => import('./views/ReviewView.vue') },
    { path: '/phrases', name: 'phrases', component: () => import('./views/PhrasesView.vue') },
    { path: '/lessons', name: 'lessons', component: () => import('./views/LessonsView.vue') },
    {
      path: '/lesson/:id',
      name: 'lesson',
      component: () => import('./views/LessonView.vue'),
      props: true,
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
})
