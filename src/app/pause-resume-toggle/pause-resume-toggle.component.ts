
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-pause-resume-toggle',
  templateUrl: './pause-resume-toggle.component.html',
  styleUrls: ['./pause-resume-toggle.component.css']
})
export class PauseResumeToggleComponent implements OnInit {

  @Input() isResumed: boolean = false; // Default Pause
  @Output() stateChanged = new EventEmitter<boolean>();

  ngOnInit(): void {
    const savedState = localStorage.getItem('isResumed');
    this.isResumed = savedState ? savedState === 'true' : false; // Default = false (Pause)
  }

  toggleState(): void {
    this.isResumed = !this.isResumed;
    this.stateChanged.emit(this.isResumed); // Let parent handle API + storage
  }
}