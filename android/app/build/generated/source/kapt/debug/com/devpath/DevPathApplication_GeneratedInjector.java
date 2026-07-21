package com.devpath;

import dagger.hilt.InstallIn;
import dagger.hilt.codegen.OriginatingElement;
import dagger.hilt.components.SingletonComponent;
import dagger.hilt.internal.GeneratedEntryPoint;

@OriginatingElement(
    topLevelClass = DevPathApplication.class
)
@GeneratedEntryPoint
@InstallIn(SingletonComponent.class)
public interface DevPathApplication_GeneratedInjector {
  void injectDevPathApplication(DevPathApplication devPathApplication);
}
