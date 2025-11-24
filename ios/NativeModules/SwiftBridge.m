//
//  SwiftBridge.m
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/13.
//

#import <Foundation/Foundation.h>
#import "React/RCTBridgeModule.h"
#import "React/RCTUtils.h"

@interface RCT_EXTERN_MODULE(PedometerModule, NSObject)
RCT_EXTERN_METHOD(isStepCountingAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isDistanceAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isFloorCountingAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isPaceAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isCadenceAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isPedometerEventTrackingAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(authorizationStatus:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(startUpdates:(nonnull NSString *)startDate)
RCT_EXTERN_METHOD(stopUpdates)
RCT_EXTERN_METHOD(queryPedometerData:(NSString *)from to:(NSString *)to resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(requestPermission:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end

@interface RCT_EXTERN_MODULE(WorkoutModule, NSObject)
RCT_EXTERN_METHOD(start:(nonnull NSDictionary *)config resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(stop:(nonnull NSDictionary *)config resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(addSamples:(nonnull NSArray *)samples resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(insertRouteData:(nonnull NSArray *)samples resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(addMetadata:(nonnull NSDictionary *)samples resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end

//@interface RCT_EXTERN_MODULE(WeatherModule, NSObject)
//RCT_EXTERN_METHOD(getCurrentWeather:(nonnull NSDictionary *)coordinate resolve:(RCTPromiseResolveBlock)resove reject:(RCTPromiseRejectBlock)reject)
//@end

@interface RCT_EXTERN_MODULE(PhotoModule, NSObject)
RCT_EXTERN_METHOD(openLimitedLibraryPicker)
RCT_EXTERN_METHOD(registerObserver)
@end

@interface RCT_EXTERN_MODULE(VoiceGuideModule, NSObject)
RCT_EXTERN_METHOD(speak:(nonnull NSString *)text params:(nonnull NSDictionary *)params resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(stop:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(setDucking:(BOOL)ducking resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(isSpeaking:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end

@interface RCT_EXTERN_MODULE(NativeUtilModule, NSObject)
@end
