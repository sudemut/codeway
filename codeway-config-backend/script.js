import http from 'k6/http';
import { sleep } from 'k6';

export let options = {
  vus: 50,
  duration: '30s',
};

export default function () {
  const headers = {
    Authorization: 'Bearer 7b92e983-4d8e-4ad0-9013-b109a12c6489', // Token Postman'dekiyle aynı
  };

  http.get('http://localhost:3001/api/config/public?project=FocusApp&country=TR', { headers });
  sleep(1);
}
