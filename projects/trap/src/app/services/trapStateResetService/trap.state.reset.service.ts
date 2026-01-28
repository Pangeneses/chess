import { Injectable } from '@angular/core';

import { AppStateResetService } from '@kwe/service/appStateResetService/app.state.reset.service';

import { UserService } from '../userService/user.service';
import { PerformerService } from '../performerService/performer.service';
import { VideoService } from '../videoService/video.service';
import { StreamService } from '../streamService/stream.service';

@Injectable({ providedIn: 'root' })
export class TrapStateResetService {

  constructor(
    private appStateResetService: AppStateResetService,
    private userService: UserService,
    private performerService: PerformerService,
    private videoService: VideoService,
    private streamService: StreamService,
  ) { }

  reset(): void {

    this.appStateResetService.reset();
    this.userService.clearCurrentUser();
    this.performerService.clearCurrentPerformer();
    this.performerService.clearCurrentPerformers();
    this.videoService.clearVideos();
    this.streamService.clearStreams();

  }
}
