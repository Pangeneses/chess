import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UuidComponent } from '@geia/component/visualComponents/uuidComponent/uuid.component';
import { IDComponent } from '@geia/component/visualComponents/idComponent/id.component';
import { RefIDComponent } from '@geia/component/visualComponents/refidComponent/refid.component';
import { MMMComponent } from '@geia/component/visualComponents/mmmComponent/mmm.component';
import { IndexerComponent } from '@geia/component/visualComponents/indexerComponent/indexer.component';
import { ChronoComponent } from '@geia/component/visualComponents/chronoComponent/chrono.component';
import { DividerComponent } from '@geia/component/visualComponents/dividerComponent/divider.component';
import { BlockComponent } from '@geia/component/visualComponents/blockComponent/block.component';
import { TextComponent } from '@geia/component/visualComponents/textComponent/text.component';

import { PipelineService } from 'src/app/service/pipelineService/pipeline.service';
import { Pipeline } from 'src/app/types/pipelineType/pipeline.type';

@Component({
  selector: 'app-page-pipeline',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UuidComponent,
    IDComponent,
    RefIDComponent,
    MMMComponent,
    IndexerComponent,
    ChronoComponent,
    DividerComponent,
    BlockComponent,
    TextComponent,
  ],
  templateUrl: './pipeline.page.html',
  styleUrls: ['./pipeline.page.scss'],
})
export class PipelinePage implements AfterViewInit {
  form: FormGroup = new FormGroup({});

  constructor(
    public pipelineService: PipelineService,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = pipelineService.buildForm();
  }

  ngAfterViewInit(): void {
    this.pipelineService.pipelines$.subscribe((pipelines) => {
      if (pipelines.length === 0) return;
      const pipeline = this.pipelineService.current();
      this.form = this.pipelineService.buildForm(pipeline);
      this.cdr.detectChanges();
    });
  }

  onIndexed(index: any) {
    if (index < 0 || index > this.pipelineService.count - 1) return;
    this.pipelineService.setIndex(index);
    const pipeline = this.pipelineService.current();
    this.form = this.pipelineService.buildForm(pipeline);
  }

  onNew() {
    const blank: Pipeline = {
      SchemaID: 'B898A0C6F5974FD29B894B52905BDDDC',
      MMM: '',
      AccessLevel: 0,
      Installed: new Date(),
      Updated: new Date(),
      Module: '',
      Server: '',
      Namespace: '',
      Enlisted: '',
      ContactID: '',
      FirstName: '',
      LastName: '',
      BackbufferIDs: [],
      StageIDs: [],
      ShaderIDs: [],
      InputIDs: [],
      OutputIDs: [],
      DescriptorIDs: [],
      RenderTargetIDs: [],
      ManPages: '',
      Comments: '',
    };
    this.pipelineService.create(blank).subscribe(() => {
      const pipeline = this.pipelineService.current();
      this.form = this.pipelineService.buildForm(pipeline);
    });
  }

  onBlur(event: FocusEvent): void {
    const id = this.form.get('PipelineID')?.value;
    if (!id) return;
    this.pipelineService.patch(id, this.form.value).subscribe();
  }

  onAccessLevel(level: number) {
    this.form.get('AccessLevel')?.setValue(level);
    const id = this.form.get('PipelineID')?.value;
    if (!id) return;
    this.pipelineService.patch(id, this.form.value).subscribe();
  }

  onAddRef(field: string, id: string) {
    const current = this.form.get(field)?.value ?? [];
    this.form.get(field)?.setValue([...current, id]);
    const pipelineId = this.form.get('PipelineID')?.value;
    if (!pipelineId) return;
    this.pipelineService.patch(pipelineId, this.form.value).subscribe();
  }

  onRemoveRef(field: string, id: string) {
    const current = this.form.get(field)?.value ?? [];
    this.form.get(field)?.setValue(current.filter((item: string) => item !== id));
    const pipelineId = this.form.get('PipelineID')?.value;
    if (!pipelineId) return;
    this.pipelineService.patch(pipelineId, this.form.value).subscribe();
  }
}
