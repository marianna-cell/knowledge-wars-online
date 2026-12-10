import { DurableObject } from 'cloudflare:workers';
import worker, { Room } from './rooms.js';

export class DuelRoom extends DurableObject {
  fetch(request) {
    return new Room(this.ctx).fetch(request);
  }

  alarm() {
    return new Room(this.ctx).alarm();
  }
}

export default worker;
