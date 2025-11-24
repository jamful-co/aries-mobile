//
//  VoideGuideModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 11/16/23.
//

import Foundation
import AVFoundation

@objc(VoiceGuideModule)
class VoiceGuideMoudle: RCTEventEmitter, AVSpeechSynthesizerDelegate {
  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc override func supportedEvents() -> [String]! {
    return []
  }
  
  var synthesizer = AVSpeechSynthesizer()
  var ducking = false
  var ignoreSlientSwitch = "inherit"
  var isSpeaking = false
  
  override init() {
    super.init()
    
    self.synthesizer.delegate = self
  }

  // MARK: - Exported Methods
  @objc
  public func speak(_ text: String, params: NSDictionary, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    let utterance = AVSpeechUtterance(string: text)
    
    synthesizer.speak(utterance)
    resolve(utterance.hash)
  }
  
  @objc
  public func stop(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    let result = synthesizer.stopSpeaking(at: .immediate)
    resolve(result)
  }
  
  @objc
  public func setDucking(_ ducking: Bool, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    self.ducking = ducking;

    if(ducking) {
      do {
        try AVAudioSession.sharedInstance().setCategory(.playback, options: .duckOthers)
      } catch {
        self.ducking = !ducking;
      }
    }

    resolve(nil);
  }
  
  @objc
  public func getVoices(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    var voices = [NSDictionary]()
    
    AVSpeechSynthesisVoice.speechVoices().forEach {
      voices.append([
        "id": $0.identifier,
        "name": $0.name,
        "language": $0.language,
        "quality": $0.quality.rawValue
      ])
    }
    
    resolve(voices)
  }
  
  @objc
  public func isSpeaking(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(self.isSpeaking);
  }

  // MARK: - Internal Methods
  
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didStart utterance: AVSpeechUtterance) {
    isSpeaking = true
    
    if (ducking) {
      try? AVAudioSession.sharedInstance().setActive(true)
    }
  }
  
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didPause utterance: AVSpeechUtterance) {
    isSpeaking = false
    
    if (ducking) {
      try? AVAudioSession.sharedInstance().setActive(false)
    }
  }
  
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
    isSpeaking = false

    if (ducking) {
      try? AVAudioSession.sharedInstance().setActive(false)
    }
  }
  
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didContinue utterance: AVSpeechUtterance) {
    isSpeaking = true

    if (ducking) {
      try? AVAudioSession.sharedInstance().setActive(true)
    }
  }
  
  func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
    isSpeaking = false

    if (ducking) {
      try? AVAudioSession.sharedInstance().setActive(false)
    }
  }
}
